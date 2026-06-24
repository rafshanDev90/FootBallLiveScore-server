const Standing = require('../models/standing.model');

const findByLeague = async (leagueId, season) => {
  const filter = { leagueId };
  if (season) filter.season = season;
  return Standing.findOne(filter).lean();
};

const upsert = async (standingData) => Standing.findOneAndUpdate(
  { leagueId: standingData.leagueId, season: standingData.season },
  { $set: standingData },
  { upsert: true, new: true, lean: true },
);

module.exports = {
  findByLeague,
  upsert,
};
