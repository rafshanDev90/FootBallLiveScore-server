const League = require('../models/league.model');

const findAll = async (filter = {}, options = {}) => {
  const page = options.page || 1;
  const limit = Math.min(options.limit || 20, 100);
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    League.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    League.countDocuments(filter),
  ]);

  return { data, total, page, limit, pages: Math.ceil(total / limit) };
};

const findById = async (id) => League.findById(id).lean();

const findByExternalId = async (externalId) => League.findOne({ externalId }).lean();

const upsert = async (leagueData) => League.findOneAndUpdate(
  { externalId: leagueData.externalId },
  { $set: leagueData },
  { upsert: true, new: true, lean: true },
);

const deleteById = async (id) => League.findByIdAndDelete(id).lean();

module.exports = {
  findAll,
  findById,
  findByExternalId,
  upsert,
  deleteById,
};
