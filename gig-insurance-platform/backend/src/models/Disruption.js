const mongoose = require('mongoose');

const disruptionSchema = new mongoose.Schema({
  city: { type: String, required: true },
  date: { type: Date, required: true },
  disruptionType: { type: String, enum: ['rainfall', 'flood', 'pollution', 'curfew'], required: true },
  value: { type: Number, required: true },
  triggered: { type: Boolean, default: false },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Disruption', disruptionSchema);
