const Team = require('../models/team.model');

const findAll = async (filter = {}, options = {}) => {
  const page = options.page || 1;
  const limit = Math.min(options.limit || 20, 100);
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Team.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Team.countDocuments(filter),
  ]);

  return { data, total, page, limit, pages: Math.ceil(total / limit) };
};

const findById = async (id) => Team.findById(id).lean();

const findByExternalId = async (externalId) => Team.findOne({ externalId }).lean();

const search = async (query, options = {}) => {
  const page = options.page || 1;
  const limit = Math.min(options.limit || 20, 100);
  const skip = (page - 1) * limit;

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const filter = { name: { $regex: escaped, $options: 'i' } };

  const [data, total] = await Promise.all([
    Team.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Team.countDocuments(filter),
  ]);

  return { data, total, page, limit, pages: Math.ceil(total / limit) };
};

const upsert = async (teamData) => Team.findOneAndUpdate(
  { externalId: teamData.externalId },
  { $set: teamData },
  { upsert: true, new: true, lean: true },
);

const deleteById = async (id) => Team.findByIdAndDelete(id).lean();

module.exports = {
  findAll,
  findById,
  findByExternalId,
  search,
  upsert,
  deleteById,
};
