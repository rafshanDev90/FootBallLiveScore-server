const mongoose = require('mongoose');

const teamSubSchema = new mongoose.Schema({
  externalId: { type: Number, required: true },
  name: { type: String, required: true },
  logo: { type: String, default: null },
  flag: { type: String, default: null },
  teamRef: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', default: null },
}, { _id: false });

const scoreSubSchema = new mongoose.Schema({
  home: { type: Number, default: null },
  away: { type: Number, default: null },
}, { _id: false });

const eventSubSchema = new mongoose.Schema({
  type: { type: String, enum: ['goal', 'card', 'substitution', 'penalty'], required: true },
  player: { type: String, default: null },
  team: { type: String, enum: ['home', 'away'], required: true },
  minute: { type: Number, required: true },
  extraMinute: { type: Number, default: null },
  detail: { type: String, default: null },
}, { _id: false });

const matchSchema = new mongoose.Schema({
  externalId: { type: Number, required: true, unique: true },
  leagueId: { type: mongoose.Schema.Types.ObjectId, ref: 'League', required: true },
  homeTeam: { type: teamSubSchema, required: true },
  awayTeam: { type: teamSubSchema, required: true },
  date: { type: Date, required: true },
  localDate: { type: String, default: null },
  status: { type: String, enum: ['scheduled', 'live', 'finished', 'cancelled'], default: 'scheduled' },
  minute: { type: Number, default: null },
  score: {
    fulltime: { type: scoreSubSchema, default: () => ({}) },
    halftime: { type: scoreSubSchema, default: () => ({}) },
  },
  round: { type: String, default: null },
  group: { type: String, default: null },
  events: [eventSubSchema],
  lastSyncedAt: { type: Date, default: null },
}, {
  timestamps: true,
});

matchSchema.index({ date: -1 });
matchSchema.index({ status: 1, date: -1 });
matchSchema.index({ leagueId: 1, date: -1 });
matchSchema.index({ 'homeTeam.externalId': 1, date: -1 });
matchSchema.index({ 'awayTeam.externalId': 1, date: -1 });

module.exports = mongoose.model('Match', matchSchema);
