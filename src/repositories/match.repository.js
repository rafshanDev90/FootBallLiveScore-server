const Match = require('../models/match.model');

const buildFilter = (filters = {}) => {
  const filter = {};

  if (filters.leagueId) filter.leagueId = filters.leagueId;
  if (filters.status) filter.status = filters.status;
  if (filters.teamId) {
    filter.$or = [
      { 'homeTeam.externalId': Number(filters.teamId) },
      { 'awayTeam.externalId': Number(filters.teamId) },
    ];
  }
  if (filters.date) {
    const start = new Date(filters.date);
    const end = new Date(start);
    end.setDate(end.getDate() + 1);
    filter.date = { $gte: start, $lt: end };
  }
  if (filters.fromDate) {
    filter.date = { ...filter.date, $gte: new Date(filters.fromDate) };
  }
  if (filters.toDate) {
    filter.date = { ...filter.date, $lte: new Date(filters.toDate) };
  }

  return filter;
};

const findAll = async (filters = {}, options = {}) => {
  const page = options.page || 1;
  const limit = Math.min(options.limit || 20, 100);
  const skip = (page - 1) * limit;
  const filter = buildFilter(filters);

  const sort = { date: options.sort === 'asc' ? 1 : -1 };

  const [data, total] = await Promise.all([
    Match.find(filter).sort(sort).skip(skip).limit(limit).lean(),
    Match.countDocuments(filter),
  ]);

  return { data, total, page, limit, pages: Math.ceil(total / limit) };
};

const findById = async (id) => Match.findById(id).lean();

const findByExternalId = async (externalId) => Match.findOne({ externalId }).lean();

const findLive = async () => Match.find({ status: 'live' }).sort({ date: -1 }).lean();

const findUpcoming = async (limit = 20) => {
  const now = new Date();
  return Match.find({ status: 'scheduled', date: { $gte: now } })
    .sort({ date: 1 })
    .limit(limit)
    .lean();
};

const findRecent = async (limit = 20) => Match.find({ status: 'finished' })
  .sort({ date: -1 })
  .limit(limit)
  .lean();

const upsert = async (matchData) => Match.findOneAndUpdate(
  { externalId: matchData.externalId },
  { $set: matchData },
  { upsert: true, new: true, lean: true },
);

const updateStatus = async (externalId, status, minute) => Match.findOneAndUpdate(
  { externalId },
  { $set: { status, minute, lastSyncedAt: new Date() } },
  { new: true, lean: true },
);

const bulkUpsert = async (matches) => {
  const ops = matches.map((match) => ({
    updateOne: {
      filter: { externalId: match.externalId },
      update: { $set: match },
      upsert: true,
    },
  }));
  return Match.bulkWrite(ops);
};

module.exports = {
  findAll,
  findById,
  findByExternalId,
  findLive,
  findUpcoming,
  findRecent,
  upsert,
  updateStatus,
  bulkUpsert,
};
