const Claim = require('../models/Claim');
const Worker = require('../models/Worker');

exports.detectFraud = async ({ workerId, location, city, lostHours = 0 }) => {
  let score = 0;

  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const [duplicateToday, weekClaims, worker] = await Promise.all([
    Claim.countDocuments({ workerId, createdAt: { $gte: today } }),
    Claim.countDocuments({ workerId, createdAt: { $gte: new Date(Date.now() - 7 * 86400000) } }),
    Worker.findById(workerId)
  ]);

  if (duplicateToday > 0) score += 40;
  if (weekClaims > 2) score += 30;
  if (!location?.latitude || !location?.longitude) score += 20;
  if (worker && worker.city !== city) score += 30;
  if (lostHours > 10) score += 15;

  score = Math.min(score, 100);

  const flag = score > 70 ? 'FRAUD' : score > 30 ? 'SUSPICIOUS' : 'SAFE';
  return { score, flag };
};
