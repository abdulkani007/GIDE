const Claim = require('../models/Claim');
const Worker = require('../models/Worker');

exports.detectFraud = async ({ workerId, policyId, location, disruptionType, city }) => {
  let fraudScore = 0;

  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    const duplicateClaims = await Claim.countDocuments({
      workerId, createdAt: { $gte: today }
    });

    if (duplicateClaims > 0) {
      fraudScore += 40;
    }

    const weekAgo = new Date();
    weekAgo.setDate(weekAgo.getDate() - 7);
    const recentClaims = await Claim.countDocuments({
      workerId, createdAt: { $gte: weekAgo }
    });

    if (recentClaims > 2) {
      fraudScore += 30;
    }

    if (!location || !location.latitude || !location.longitude) {
      fraudScore += 20;
    }

    const worker = await Worker.findById(workerId);
    if (worker && worker.city !== city) {
      fraudScore += 30;
    }

    if (location && location.lostHours > 10) {
      fraudScore += 15;
    }

  } catch (error) {
    console.error('Fraud detection error:', error);
    fraudScore = 50;
  }

  return Math.min(fraudScore, 100);
};
