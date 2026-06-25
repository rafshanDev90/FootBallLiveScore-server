const mongoose = require('mongoose');

const standingEntrySchema = new mongoose.Schema({
  group: { type: String, default: '' },
  position: { type: Number, required: true },
  teamId: { type: Number, required: true },
  teamName: { type: String, required: true },
  teamLogo: { type: String, default: null },
  teamFlag: { type: String, default: null },
  played: { type: Number, default: 0 },
  won: { type: Number, default: 0 },
  drawn: { type: Number, default: 0 },
  lost: { type: Number, default: 0 },
  goalsFor: { type: Number, default: 0 },
  goalsAgainst: { type: Number, default: 0 },
  goalDifference: { type: Number, default: 0 },
  points: { type: Number, default: 0 },
  form: [{ type: String, enum: ['W', 'D', 'L'], default: null }],
}, { _id: false });

const standingSchema = new mongoose.Schema({
  leagueId: { type: mongoose.Schema.Types.ObjectId, ref: 'League', required: true },
  season: { type: Number, required: true },
  entries: [standingEntrySchema],
  lastSyncedAt: { type: Date, default: null },
}, {
  timestamps: true,
});

standingSchema.index({ leagueId: 1, season: 1 }, { unique: true });

module.exports = mongoose.model('Standing', standingSchema);
