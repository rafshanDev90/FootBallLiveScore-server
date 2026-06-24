const mongoose = require('mongoose');

const teamSubSchema = new mongoose.Schema({
  externalId: { type: Number, required: true },
  name: { type: String, required: true },
  logo: { type: String, default: null },
}, { _id: false });

const scoreSubSchema = new mongoose.Schema({
  home: { type: Number, default: null },
  away: { type: Number, default: null },
}, { _id: false });

const eventSubSchema = new mongoose.Schema({
  type: {
    type: String,
    enum: ['goal', 'card', 'substitution', 'var'],
    required: true,
  },
  player: { type: String, default: null },
  teamId: { type: Number, required: true },
  minute: { type: Number, required: true },
  detail: { type: String, default: null },
}, { _id: false });

const statisticSubSchema = new mongoose.Schema({
  type: { type: String, required: true },
  home: { type: mongoose.Schema.Types.Mixed, default: null },
  away: { type: mongoose.Schema.Types.Mixed, default: null },
}, { _id: false });

const lineupSubSchema = new mongoose.Schema({
  formation: { type: String, default: null },
  startingXI: [{
    player: { type: String, required: true },
    number: { type: Number, default: null },
    position: { type: String, default: null },
  }],
  substitutes: [{
    player: { type: String, required: true },
    number: { type: Number, default: null },
    position: { type: String, default: null },
  }],
}, { _id: false });

const matchSchema = new mongoose.Schema({
  externalId: { type: Number, required: true, unique: true, index: true },
  leagueId: { type: mongoose.Schema.Types.ObjectId, ref: 'League', default: null },
  round: { type: String, default: null },
  date: { type: Date, required: true },
  homeTeam: { type: teamSubSchema, required: true },
  awayTeam: { type: teamSubSchema, required: true },
  score: {
    fulltime: { type: scoreSubSchema, default: () => ({}) },
    halftime: { type: scoreSubSchema, default: () => ({}) },
    extratime: { type: scoreSubSchema, default: () => ({}) },
    penalty: { type: scoreSubSchema, default: () => ({}) },
  },
  status: {
    type: String,
    enum: ['scheduled', 'live', 'finished', 'postponed', 'cancelled', 'time-to-be-defined'],
    required: true,
    default: 'scheduled',
    index: true,
  },
  minute: { type: Number, default: null },
  events: [eventSubSchema],
  statistics: [statisticSubSchema],
  lineup: {
    home: { type: lineupSubSchema, default: () => ({}) },
    away: { type: lineupSubSchema, default: () => ({}) },
  },
  lastSyncedAt: { type: Date, default: null },
}, {
  timestamps: true,
});

matchSchema.index({ date: 1 });
matchSchema.index({ status: 1, date: -1 });
matchSchema.index({ leagueId: 1, status: 1, date: -1 });
matchSchema.index({ 'homeTeam.externalId': 1, date: -1 });
matchSchema.index({ 'awayTeam.externalId': 1, date: -1 });

module.exports = mongoose.model('Match', matchSchema);
