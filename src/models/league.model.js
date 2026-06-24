const mongoose = require('mongoose');

const leagueSchema = new mongoose.Schema({
  externalId: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  season: { type: Number, required: true },
  logo: { type: String, default: null },
  country: { type: String, default: null },
  startDate: { type: Date, default: null },
  endDate: { type: Date, default: null },
}, {
  timestamps: true,
});

leagueSchema.index({ name: 1, season: 1 });

module.exports = mongoose.model('League', leagueSchema);
