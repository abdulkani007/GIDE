const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
  workerId: { type: mongoose.Schema.Types.ObjectId, ref: 'Worker', required: true },
  policyId: { type: mongoose.Schema.Types.ObjectId, ref: 'Policy', required: true },
  disruptionType: { type: String, enum: ['rainfall', 'flood', 'pollution', 'curfew'], required: true },
  triggerValue: { type: Number, required: true },
  lostHours: { type: Number, required: true },
  payoutAmount: { type: Number, required: true },
  status: { type: String, enum: ['pending', 'approved', 'rejected', 'paid'], default: 'pending' },
  fraudScore: { type: Number, default: 0 },
  fraudFlag: { type: String, enum: ['SAFE', 'SUSPICIOUS', 'FRAUD'], default: 'SAFE' },
  location: { latitude: Number, longitude: Number },
  createdAt: { type: Date, default: Date.now },
  processedAt: Date
});

module.exports = mongoose.model('Claim', claimSchema);
