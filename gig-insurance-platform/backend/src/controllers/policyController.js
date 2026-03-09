const Policy = require('../models/Policy');
const Worker = require('../models/Worker');
const axios = require('axios');

const calculatePremium = (riskScore, averageDailyIncome) => {
  const basePremium = 30;
  const riskMultiplier = 1 + (riskScore / 100);
  return Math.round(basePremium * riskMultiplier);
};

exports.activatePolicy = async (req, res) => {
  try {
    const { workerId } = req.body;

    const worker = await Worker.findById(workerId);
    if (!worker) {
      return res.status(404).json({ error: 'Worker not found' });
    }

    const activePolicy = await Policy.findOne({
      workerId, status: 'active', endDate: { $gte: new Date() }
    });

    if (activePolicy) {
      return res.status(400).json({ error: 'Active policy already exists' });
    }

    const riskResponse = await axios.post(`${process.env.AI_SERVICE_URL}/calculate-risk`, {
      city: worker.city, workingZone: worker.workingZone, averageDailyIncome: worker.averageDailyIncome
    }).catch(() => ({ data: { riskScore: worker.riskScore } }));

    const riskScore = riskResponse.data.riskScore;
    const weeklyPremium = calculatePremium(riskScore, worker.averageDailyIncome);
    const coverageLimit = worker.averageDailyIncome * 7;

    const startDate = new Date();
    const endDate = new Date();
    endDate.setDate(endDate.getDate() + 7);

    const policy = new Policy({
      workerId, weeklyPremium, coverageLimit, startDate, endDate, riskScore, status: 'active'
    });

    await policy.save();
    res.status(201).json({ message: 'Policy activated successfully', policy });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getActivePolicy = async (req, res) => {
  try {
    const policy = await Policy.findOne({
      workerId: req.params.workerId, status: 'active', endDate: { $gte: new Date() }
    }).populate('workerId');

    if (!policy) {
      return res.status(404).json({ error: 'No active policy found' });
    }

    res.json(policy);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getWorkerPolicies = async (req, res) => {
  try {
    const policies = await Policy.find({ workerId: req.params.workerId }).sort({ createdAt: -1 });
    res.json(policies);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
