const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  externalId: { type: Number, required: true, unique: true },
  name: { type: String, required: true },
  teamId: { type: Number, default: null },
  position: { type: String, default: null },
  nationality: { type: String, default: null },
  jerseyNumber: { type: Number, default: null },
}, {
  timestamps: true,
});

playerSchema.index({ teamId: 1 });
playerSchema.index({ name: 1 });

module.exports = mongoose.model('Player', playerSchema);
