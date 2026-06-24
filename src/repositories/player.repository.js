const Player = require('../models/player.model');

const findAll = async (filter = {}, options = {}) => {
  const page = options.page || 1;
  const limit = Math.min(options.limit || 20, 100);
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Player.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Player.countDocuments(filter),
  ]);

  return { data, total, page, limit, pages: Math.ceil(total / limit) };
};

const findById = async (id) => Player.findById(id).lean();

const findByExternalId = async (externalId) => Player.findOne({ externalId }).lean();

const findByTeam = async (teamId, options = {}) => {
  const page = options.page || 1;
  const limit = Math.min(options.limit || 50, 100);
  const skip = (page - 1) * limit;

  const [data, total] = await Promise.all([
    Player.find({ teamId }).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Player.countDocuments({ teamId }),
  ]);

  return { data, total, page, limit, pages: Math.ceil(total / limit) };
};

const search = async (query, options = {}) => {
  const page = options.page || 1;
  const limit = Math.min(options.limit || 20, 100);
  const skip = (page - 1) * limit;

  const escaped = query.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
  const filter = { name: { $regex: escaped, $options: 'i' } };

  const [data, total] = await Promise.all([
    Player.find(filter).sort({ name: 1 }).skip(skip).limit(limit).lean(),
    Player.countDocuments(filter),
  ]);

  return { data, total, page, limit, pages: Math.ceil(total / limit) };
};

const upsert = async (playerData) => Player.findOneAndUpdate(
  { externalId: playerData.externalId },
  { $set: playerData },
  { upsert: true, new: true, lean: true },
);

module.exports = {
  findAll,
  findById,
  findByExternalId,
  findByTeam,
  search,
  upsert,
};
