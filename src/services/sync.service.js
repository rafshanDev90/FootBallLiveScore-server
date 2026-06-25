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

const mapStatus = (finished, timeElapsed) => {
  if (finished === 'true' || finished === true || finished === 'TRUE') return 'finished';
  if (timeElapsed && timeElapsed !== 'notstarted') return 'live';
  return 'scheduled';
};

let teamRefCache = {};

const buildTeamRefCache = async () => {
  const Team = require('../models/team.model');
  const all = await Team.find({}, { externalId: 1, flag: 1 }).lean();
  teamRefCache = {};
  for (const t of all) {
    teamRefCache[t.externalId] = { _id: t._id, flag: t.flag };
  }
};

const getTeamInfo = async (externalId) => {
  if (!externalId) return { teamRef: null, flag: null };
  if (teamRefCache[externalId]) return teamRefCache[externalId];

  const Team = require('../models/team.model');
  const team = await Team.findOne({ externalId }, { _id: 1, flag: 1 }).lean();
  if (team) {
    teamRefCache[externalId] = { _id: team._id, flag: team.flag };
    return { _id: team._id, flag: team.flag };
  }
  return { teamRef: null, flag: null };
};

const mapGameToMatch = async (game, leagueId) => {
  const homeExtId = game.home_team_id ? parseInt(game.home_team_id, 10) : 0;
  const awayExtId = game.away_team_id ? parseInt(game.away_team_id, 10) : 0;

  const homeName = game.home_team_name_en || game.home_team_label || null;
  const awayName = game.away_team_name_en || game.away_team_label || null;

  const homeInfo = await getTeamInfo(homeExtId);
  const awayInfo = await getTeamInfo(awayExtId);

  return {
    externalId: parseInt(game.id, 10),
    leagueId,
    homeTeam: {
      externalId: homeExtId,
      name: homeName,
      logo: null,
      flag: homeInfo.flag || null,
      teamRef: homeInfo._id || null,
    },
    awayTeam: {
      externalId: awayExtId,
      name: awayName,
      logo: null,
      flag: awayInfo.flag || null,
      teamRef: awayInfo._id || null,
    },
    date: game.local_date ? new Date(game.local_date) : new Date(0),
    localDate: game.local_date || null,
    status: mapStatus(game.finished, game.time_elapsed),
    minute: parseScore(game.time_elapsed),
    score: {
      fulltime: {
        home: parseScore(game.home_score),
        away: parseScore(game.away_score),
      },
      halftime: { home: null, away: null },
    },
    round: game.round || null,
    group: game.group_name_en || game.group_name || null,
  };
};

const seedTeams = async () => {
  logger.info('Seeding teams from worldcup26.ir...');
  const teams = await worldcupClient.getTeams();

  const ops = teams.map((t) => ({
    updateOne: {
      filter: { externalId: parseInt(t.id, 10) },
      update: {
        $set: {
          externalId: parseInt(t.id, 10),
          name: t.name_en || t.name,
          country: t.name_en || t.name,
          logo: null,
          flag: t.flag || null,
          group: t.group_name_en || t.group_name || null,
        },
      },
      upsert: true,
    },
  }));

  let count = 0;
  if (ops.length > 0) {
    const Team = require('../models/team.model');
    const result = await Team.bulkWrite(ops);
    count = (result.upsertedCount || 0) + (result.modifiedCount || 0);
  }

  logger.info({ count }, 'Teams seeded');
  return count || teams.length;
};

const seedMatches = async (leagueId) => {
  logger.info('Seeding matches from worldcup26.ir...');
  const games = await worldcupClient.getGames();

  const matches = await Promise.all(games.map((g) => mapGameToMatch(g, leagueId)));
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
  const teamFlagMap = {};
  for (const t of allTeams) {
    teamMap[t.id] = t.name_en;
    teamFlagMap[t.id] = t.flag || null;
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
      teamFlag: teamFlagMap[t.team_id] || null,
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
  teamRefCache = {};
  await buildTeamRefCache();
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
    const matchData = await mapGameToMatch(g, league._id);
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
  ensureLeague,
  seedAll,
  seedMatches,
  syncLiveMatches,
  syncStandings,
};
