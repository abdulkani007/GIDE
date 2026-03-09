const Claim = require('../models/Claim');
const Policy = require('../models/Policy');
const Worker = require('../models/Worker');
const { detectFraud } = require('../utils/fraudDetection');

exports.createClaim = async (req, res) => {
  try {
    const { workerId, disruptionType, triggerValue, lostHours, location } = req.body;

    const policy = await Policy.findOne({
      workerId, status: 'active', endDate: { $gte: new Date() }
    });

    if (!policy) {
      return res.status(400).json({ error: 'No active policy found' });
    }

    const worker = await Worker.findById(workerId);
    const hourlyIncome = worker.averageDailyIncome / 8;
    const payoutAmount = Math.min(hourlyIncome * lostHours, policy.coverageLimit);

    const fraudScore = await detectFraud({
      workerId, policyId: policy._id, location, disruptionType, city: worker.city
    });

    const claim = new Claim({
      workerId, policyId: policy._id, disruptionType, triggerValue,
      lostHours, payoutAmount, fraudScore, location,
      status: fraudScore > 70 ? 'rejected' : 'pending'
    });

    await claim.save();

    if (fraudScore < 30) {
      claim.status = 'approved';
      await claim.save();
    }

    res.status(201).json({ message: 'Claim created successfully', claim });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getWorkerClaims = async (req, res) => {
  try {
    const claims = await Claim.find({ workerId: req.params.workerId })
      .populate('policyId').sort({ createdAt: -1 });
    res.json(claims);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.processPayout = async (req, res) => {
  try {
    const claim = await Claim.findById(req.params.claimId).populate('workerId');
    
    if (!claim) {
      return res.status(404).json({ error: 'Claim not found' });
    }

    if (claim.status !== 'approved') {
      return res.status(400).json({ error: 'Claim not approved' });
    }

    console.log(`Processing payout of ₹${claim.payoutAmount} to UPI: ${claim.workerId.upiId}`);

    claim.status = 'paid';
    claim.processedAt = new Date();
    await claim.save();

    res.json({ message: 'Payout processed successfully', claim });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllClaims = async (req, res) => {
  try {
    const claims = await Claim.find()
      .populate('workerId').populate('policyId').sort({ createdAt: -1 });
    res.json(claims);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
