const Worker = require('../models/Worker');
const Policy = require('../models/Policy');
const Claim = require('../models/Claim');
const Disruption = require('../models/Disruption');

exports.getDashboardStats = async (req, res) => {
  try {
    const [totalWorkers, activePolicies, premiumsAgg, claimsPaidAgg, fraudAlerts, recentDisruptions, claimsByStatus] =
      await Promise.all([
        Worker.countDocuments(),
        Policy.countDocuments({ status: 'active', endDate: { $gte: new Date() } }),
        Policy.aggregate([{ $group: { _id: null, total: { $sum: '$weeklyPremium' } } }]),
        Claim.aggregate([{ $match: { status: 'paid' } }, { $group: { _id: null, total: { $sum: '$payoutAmount' } } }]),
        Claim.countDocuments({ fraudScore: { $gt: 70 } }),
        Disruption.find().sort({ createdAt: -1 }).limit(10),
        Claim.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }])
      ]);

    res.json({
      totalWorkers,
      activePolicies,
      totalPremiumsCollected: premiumsAgg[0]?.total || 0,
      totalClaimsPaid: claimsPaidAgg[0]?.total || 0,
      fraudAlerts,
      recentDisruptions,
      claimsByStatus
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAnalyticsData = async (req, res) => {
  try {
    // Workers registered per day (last 7 days)
    const sevenDaysAgo = new Date();
    sevenDaysAgo.setDate(sevenDaysAgo.getDate() - 6);
    sevenDaysAgo.setHours(0, 0, 0, 0);

    const workerGrowth = await Worker.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, count: { $sum: 1 } } },
      { $sort: { _id: 1 } }
    ]);

    // Premium collected per day (last 7 days)
    const premiumTrend = await Policy.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } }, total: { $sum: '$weeklyPremium' } } },
      { $sort: { _id: 1 } }
    ]);

    // Claims vs payouts per day
    const claimsTrend = await Claim.aggregate([
      { $match: { createdAt: { $gte: sevenDaysAgo } } },
      {
        $group: {
          _id: { $dateToString: { format: '%Y-%m-%d', date: '$createdAt' } },
          claims: { $sum: 1 },
          payouts: { $sum: { $cond: [{ $eq: ['$status', 'paid'] }, '$payoutAmount', 0] } }
        }
      },
      { $sort: { _id: 1 } }
    ]);

    // Fraud distribution
    const fraudDist = await Claim.aggregate([
      {
        $group: {
          _id: {
            $switch: {
              branches: [
                { case: { $gt: ['$fraudScore', 70] }, then: 'FRAUD' },
                { case: { $gt: ['$fraudScore', 30] }, then: 'SUSPICIOUS' }
              ],
              default: 'SAFE'
            }
          },
          count: { $sum: 1 }
        }
      }
    ]);

    // Disruption frequency by type
    const disruptionFreq = await Disruption.aggregate([
      { $group: { _id: '$disruptionType', count: { $sum: 1 } } }
    ]);

    // Top risky zones
    const topZones = await Worker.aggregate([
      { $group: { _id: '$workingZone', avgRisk: { $avg: '$riskScore' }, count: { $sum: 1 } } },
      { $sort: { avgRisk: -1 } }
    ]);

    // Build 7-day date labels
    const labels = [];
    for (let i = 6; i >= 0; i--) {
      const d = new Date();
      d.setDate(d.getDate() - i);
      labels.push(d.toISOString().split('T')[0]);
    }

    const mapByDate = (arr, key = 'count') =>
      labels.map(date => {
        const found = arr.find(x => x._id === date);
        return found ? found[key] : 0;
      });

    res.json({
      labels,
      workerGrowth: mapByDate(workerGrowth),
      premiumTrend: mapByDate(premiumTrend, 'total'),
      claimsTrend: labels.map(date => {
        const found = claimsTrend.find(x => x._id === date);
        return { claims: found?.claims || 0, payouts: found?.payouts || 0 };
      }),
      fraudDist: fraudDist.map(f => ({ name: f._id, value: f.count })),
      disruptionFreq: disruptionFreq.map(d => ({ name: d._id, count: d.count })),
      topZones: topZones.map(z => ({ zone: z._id, avgRisk: Math.round(z.avgRisk || 0), count: z.count }))
    });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getDisruptionStats = async (req, res) => {
  try {
    const stats = await Disruption.aggregate([
      {
        $group: {
          _id: { city: '$city', type: '$disruptionType' },
          count: { $sum: 1 },
          avgValue: { $avg: '$value' },
          maxValue: { $max: '$value' }
        }
      }
    ]);
    res.json(stats);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAllWorkersAdmin = async (req, res) => {
  try {
    const workers = await Worker.find().select('-password').sort({ createdAt: -1 });
    res.json(workers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
