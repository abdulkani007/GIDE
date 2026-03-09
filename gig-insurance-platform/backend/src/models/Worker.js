const mongoose = require('mongoose');

const workerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  city: { type: String, required: true },
  deliveryPlatform: { type: String, required: true },
  workingZone: { type: String, required: true },
  averageDailyIncome: { type: Number, required: true },
  upiId: { type: String, required: true },
  riskScore: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

module.exports = mongoose.model('Worker', workerSchema);
