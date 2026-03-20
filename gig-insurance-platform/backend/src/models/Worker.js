const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const workerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  phone: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  city: { type: String, required: true },
  deliveryPlatform: { type: String, required: true },
  workingZone: { type: String, required: true },
  averageDailyIncome: { type: Number, required: true },
  upiId: { type: String, required: true },
  riskScore: { type: Number, default: 0 },
  createdAt: { type: Date, default: Date.now }
});

workerSchema.pre('save', async function (next) {
  if (!this.isModified('password')) return next();
  this.password = await bcrypt.hash(this.password, 10);
  next();
});

workerSchema.methods.comparePassword = function (plain) {
  return bcrypt.compare(plain, this.password);
};

module.exports = mongoose.model('Worker', workerSchema);
