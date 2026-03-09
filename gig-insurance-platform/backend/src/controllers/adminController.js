const Worker = require('../models/Worker');
const Policy = require('../models/Policy');
const Claim = require('../models/Claim');
const Disruption = require('../models/Disruption');

exports.getDashboardStats = async (req, res) => {
  try {
    const totalWorkers = await Worker.countDocuments();
    const activePolicies = await Policy.countDocuments({ status: 'active', endDate: { $gte: new Date() } });
    
    const premiumsCollected = await Policy.aggregate([
      { $group: { _id: null, total: { $sum: '$weeklyPremium' } } }
    ]);

    const claimsPaid = await Claim.aggregate([
      { $match: { status: 'paid' } },
      { $group: { _id: null, total: { $sum: '$payoutAmount' } } }
    ]);

    const fraudAlerts = await Claim.countDocuments({ fraudScore: { $gt: 70 } });

    const recentDisruptions = await Disruption.find().sort({ createdAt: -1 }).limit(10);

    const claimsByStatus = await Claim.aggregate([
      { $group: { _id: '$status', count: { $sum: 1 } } }
    ]);

    res.json({
      totalWorkers,
      activePolicies,
      totalPremiumsCollected: premiumsCollected[0]?.total || 0,
      totalClaimsPaid: claimsPaid[0]?.total || 0,
      fraudAlerts,
      recentDisruptions,
      claimsByStatus
    });
  } catch (error) {
    res.status(500).json({ error: error.message });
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
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
