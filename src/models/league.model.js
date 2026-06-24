const mongoose = require('mongoose');

const leagueSchema = new mongoose.Schema({
  externalId: { type: Number, required: true, unique: true, index: true },
  name: { type: String, required: true },
  season: { type: Number, required: true },
  logo: { type: String, default: null },
  country: { type: String, default: null },
  countryFlag: { type: String, default: null },
  startDate: { type: Date, default: null },
  endDate: { type: Date, default: null },
  currentMatchday: { type: Number, default: null },
}, {
  timestamps: true,
});

leagueSchema.index({ name: 1, season: 1 }, { unique: true });

module.exports = mongoose.model('League', leagueSchema);
