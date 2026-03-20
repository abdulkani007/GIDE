const Claim = require('../models/Claim');
const Policy = require('../models/Policy');
const Worker = require('../models/Worker');
const { detectFraud } = require('../utils/fraudDetection');

exports.createClaim = async (req, res) => {
  try {
    const { workerId, disruptionType, triggerValue, lostHours, location } = req.body;

    const policy = await Policy.findOne({ workerId, status: 'active', endDate: { $gte: new Date() } });
    if (!policy) return res.status(400).json({ error: 'No active policy found' });

    const worker = await Worker.findById(workerId);
    const hourlyIncome = worker.averageDailyIncome / 8;
    const payoutAmount = Math.min(hourlyIncome * lostHours, policy.coverageLimit);

    const { score: fraudScore, flag: fraudFlag } = await detectFraud({
      workerId, location, city: worker.city, lostHours
    });

    const claim = await Claim.create({
      workerId, policyId: policy._id, disruptionType, triggerValue,
      lostHours, payoutAmount, fraudScore, fraudFlag, location,
      status: fraudScore > 70 ? 'rejected' : fraudScore < 30 ? 'approved' : 'pending'
    });

    res.status(201).json({ claim });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getWorkerClaims = async (req, res) => {
  try {
    const claims = await Claim.find({ workerId: req.params.workerId })
      .populate('policyId').sort({ createdAt: -1 });
    res.json(claims);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.processPayout = async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.claimId).populate('workerId');
    if (!claim) return res.status(404).json({ error: 'Claim not found' });
    if (claim.status !== 'approved') return res.status(400).json({ error: 'Claim not approved' });

    // Mock UPI/Razorpay payout
    claim.status = 'paid';
    claim.processedAt = new Date();
    await claim.save();

    res.json({ message: `Payout of ₹${claim.payoutAmount} sent to ${claim.workerId.upiId}`, claim });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAllClaims = async (req, res) => {
  try {
    const claims = await Claim.find()
      .populate('workerId', 'name city upiId')
      .populate('policyId', 'weeklyPremium coverageLimit')
      .sort({ createdAt: -1 });
    res.json(claims);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
