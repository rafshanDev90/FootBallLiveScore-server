const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  externalId: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  country: { type: String, default: null },
  logo: { type: String, default: null },
  flag: { type: String, default: null },
  group: { type: String, default: null },
}, {
  timestamps: true,
});

teamSchema.index({ name: 1 });

module.exports = mongoose.model('Team', teamSchema);
