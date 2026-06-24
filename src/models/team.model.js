const mongoose = require('mongoose');

const teamSchema = new mongoose.Schema({
  externalId: { type: Number, required: true, unique: true, index: true },
  name: { type: String, required: true },
  shortName: { type: String, default: null },
  logo: { type: String, default: null },
  country: { type: String, default: null },
  venue: { type: String, default: null },
  founded: { type: Number, default: null },
}, {
  timestamps: true,
});

teamSchema.index({ name: 'text' });

module.exports = mongoose.model('Team', teamSchema);
