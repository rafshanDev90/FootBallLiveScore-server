const mongoose = require('mongoose');

const playerSchema = new mongoose.Schema({
  externalId: { type: Number, required: true, unique: true, index: true },
  name: { type: String, required: true },
  position: { type: String, default: null },
  nationality: { type: String, default: null },
  dateOfBirth: { type: Date, default: null },
  photo: { type: String, default: null },
  teamId: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', default: null },
}, {
  timestamps: true,
});

playerSchema.index({ name: 'text' });

module.exports = mongoose.model('Player', playerSchema);
