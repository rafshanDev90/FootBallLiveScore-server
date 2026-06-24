const logger = require('../utils/logger');
const cache = require('./cache');
const worldcupClient = require('../clients/worldcup.client');
const teamRepo = require('../repositories/team.repository');
const matchRepo = require('../repositories/match.repository');
const standingRepo = require('../repositories/standing.repository');
const League = require('../models/league.model');

const LEAGUE_CACHE_KEY = 'league:worldcup2026';

const ensureLeague = async () => {
  let league = await League.findOne({ externalId: 2026 }).lean();
  if (!league) {
    league = await League.create({
      externalId: 2026,
      name: 'FIFA World Cup',
      season: 2026,
      logo: 'https://worldcup26.ir/logo.png',
      country: 'World',
      startDate: new Date('2026-06-11'),
      endDate: new Date('2026-07-19'),
    });
    logger.info('Created FIFA World Cup 2026 league in database');
  }
  return league;
};

const parseScore = (val) => {
  const n = parseInt(val, 10);
  return isNaN(n) ? null : n;
};

const parseDate = (dateStr) => {
  if (!dateStr) return new Date();
  const parts = dateStr.match(/(\d{2})\/(\d{2})\/(\d{4})\s+(\d{2}):(\d{2})/);
  if (!parts) return new Date(dateStr);
  const [, month, day, year, hour, minute] = parts;
  return new Date(`${year}-${month}-${day}T${hour}:${minute}:00-06:00`);
};

const mapStatus = (finished, timeElapsed) => {
  if (finished === 'TRUE') return 'finished';
  if (timeElapsed && timeElapsed !== 'notstarted' && timeElapsed !== 'finished') {
    return 'live';
  }
  return 'scheduled';
};

const parseScorers = (scorersStr) => {
  if (!scorersStr || scorersStr === 'null' || scorersStr === '{}') return [];
  try {
    const cleaned = scorersStr.replace(/[{}"]/g, '');
    return cleaned.split(',').map((s) => s.trim()).filter(Boolean).map((s) => {
      const match = s.match(/^(.+?)\s+(\d+)'?$/);
      if (match) {
        return { player: match[1].trim(), minute: parseInt(match[2], 10) };
      }
      return { player: s, minute: null };
    });
  } catch {
    return [];
  }
};

const mapGameToMatch = (game, leagueId) => {
  const homeScore = parseScore(game.home_score);
  const awayScore = parseScore(game.away_score);
  const status = mapStatus(game.finished, game.time_elapsed);

  const events = [];
  const homeScorers = parseScorers(game.home_scorers);
  const awayScorers = parseScorers(game.away_scorers);

  homeScorers.forEach((s) => {
    events.push({
      type: 'goal',
      player: s.player,
      teamId: parseInt(game.home_team_id, 10),
      minute: s.minute || 0,
      detail: null,
    });
  });

  awayScorers.forEach((s) => {
    events.push({
      type: 'goal',
      player: s.player,
      teamId: parseInt(game.away_team_id, 10),
      minute: s.minute || 0,
      detail: null,
    });
  });

  let minute = null;
  if (status === 'live') {
    const elapsed = parseInt(game.time_elapsed, 10);
    minute = isNaN(elapsed) ? null : elapsed;
  }

  return {
    externalId: parseInt(game.id, 10),
    leagueId,
    round: game.matchday ? `Matchday ${game.matchday}` : game.group,
    date: parseDate(game.local_date),
    homeTeam: {
      externalId: parseInt(game.home_team_id, 10),
      name: game.home_team_name_en || game.home_team_name_fa || game.home_team_label || 'TBD',
      logo: null,
    },
    awayTeam: {
      externalId: parseInt(game.away_team_id, 10),
      name: game.away_team_name_en || game.away_team_name_fa || game.away_team_label || 'TBD',
      logo: null,
    },
    score: {
      fulltime: { home: homeScore, away: awayScore },
      halftime: { home: null, away: null },
      extratime: { home: null, away: null },
      penalty: { home: null, away: null },
    },
    status,
    minute,
    events,
    statistics: [],
    lineup: { home: {}, away: {} },
    lastSyncedAt: new Date(),
  };
};

const seedTeams = async () => {
  logger.info('Seeding teams from worldcup26.ir...');
  const teams = await worldcupClient.getTeams();
  let count = 0;

  for (const t of teams) {
    await teamRepo.upsert({
      externalId: parseInt(t.id, 10),
      name: t.name_en,
      logo: t.flag || null,
      country: t.name_en,
    });
    count++;
  }

  logger.info({ count }, 'Teams seeded');
  return count;
};

const seedMatches = async (leagueId) => {
  logger.info('Seeding matches from worldcup26.ir...');
  const games = await worldcupClient.getGames();
  const matches = games.map((g) => mapGameToMatch(g, leagueId));

  const result = await matchRepo.bulkUpsert(matches);
  const upserted = result.upsertedCount || 0;
  const modified = result.modifiedCount || 0;

  logger.info({ total: matches.length, upserted, modified }, 'Matches seeded');
  return matches.length;
};

const seedStandings = async (leagueId) => {
  logger.info('Seeding standings from worldcup26.ir...');
  const groups = await worldcupClient.getGroups();

  const allTeams = await worldcupClient.getTeams();
  const teamMap = {};
  for (const t of allTeams) {
    teamMap[t.id] = t.name_en;
  }

  const allEntries = [];

  for (const g of groups) {
    const groupName = g.name_en || g.name || '';
    const entries = g.teams.map((t) => ({
      group: groupName,
      position: t._id ? 0 : 0,
      teamId: parseInt(t.team_id, 10),
      teamName: teamMap[t.team_id] || '',
      teamLogo: null,
      played: parseInt(t.mp, 10) || 0,
      won: parseInt(t.w, 10) || 0,
      drawn: parseInt(t.d, 10) || 0,
      lost: parseInt(t.l, 10) || 0,
      goalsFor: parseInt(t.gf, 10) || 0,
      goalsAgainst: parseInt(t.ga, 10) || 0,
      goalDifference: parseInt(t.gd, 10) || 0,
      points: parseInt(t.pts, 10) || 0,
      form: [],
    }));

    entries.sort((a, b) => {
      if (b.points !== a.points) return b.points - a.points;
      if (b.goalDifference !== a.goalDifference) return b.goalDifference - a.goalDifference;
      return b.goalsFor - a.goalsFor;
    });

    entries.forEach((e, idx) => { e.position = idx + 1; });
    allEntries.push(...entries);
  }

  await standingRepo.upsert({
    leagueId,
    season: 2026,
    entries: allEntries,
    lastSyncedAt: new Date(),
  });

  logger.info({ count: groups.length }, 'Standings seeded');
  return groups.length;
};

const seedAll = async () => {
  logger.info('Starting full data seed...');

  const league = await ensureLeague();

  const teamCount = await seedTeams();
  const matchCount = await seedMatches(league._id);
  const standingCount = await seedStandings(league._id);

  await cache.set(LEAGUE_CACHE_KEY, league, 3600);
  await cache.del('matches:live').catch(() => {});
  await cache.del('matches:upcoming:*').catch(() => {});
  await cache.del('matches:recent:*').catch(() => {});
  await cache.del('teams:*').catch(() => {});

  logger.info({ teamCount, matchCount, standingCount }, 'Seed complete');
  return { teamCount, matchCount, standingCount };
};

const { broadcastMatchUpdate, broadcastMatchScore, broadcastMatchStatus } = require('../real-time');

const syncLiveMatches = async () => {
  const league = await ensureLeague();

  const games = await worldcupClient.getGames();
  const liveGames = games.filter((g) => {
    const status = mapStatus(g.finished, g.time_elapsed);
    return status === 'live';
  });

  if (liveGames.length === 0) {
    return { updated: 0, live: 0 };
  }

  for (const g of liveGames) {
    const externalId = parseInt(g.id, 10);
    const oldMatch = await matchRepo.findByExternalId(externalId);
    const matchData = mapGameToMatch(g, league._id);
    const updated = await matchRepo.upsert(matchData);

    broadcastMatchUpdate(updated);

    if (oldMatch) {
      const oldHome = oldMatch.score?.fulltime?.home;
      const oldAway = oldMatch.score?.fulltime?.away;
      const newHome = updated.score?.fulltime?.home;
      const newAway = updated.score?.fulltime?.away;

      if (oldHome !== newHome || oldAway !== newAway) {
        broadcastMatchScore(externalId, newHome, newAway, updated.status);
      }

      if (oldMatch.status !== updated.status) {
        broadcastMatchStatus(externalId, updated.status);
      }
    }

    const cacheKey = `match:${externalId}`;
    await cache.set(cacheKey, updated, 30).catch(() => {});
  }

  logger.info({ liveCount: liveGames.length }, 'Live matches synced');
  return { updated: liveGames.length, live: liveGames.length };
};

const syncStandings = async () => {
  const league = await ensureLeague();
  await seedStandings(league._id);

  await cache.del('standings:worldcup2026').catch(() => {});

  logger.info('Standings sync complete');
};

module.exports = {
  seedAll,
  syncLiveMatches,
  syncStandings,
};
