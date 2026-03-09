const Worker = require('../models/Worker');
const axios = require('axios');

exports.registerWorker = async (req, res) => {
  try {
    const { name, phone, email, city, deliveryPlatform, workingZone, averageDailyIncome, upiId } = req.body;

    const existingWorker = await Worker.findOne({ $or: [{ email }, { phone }] });
    if (existingWorker) {
      return res.status(400).json({ error: 'Worker already registered' });
    }

    const riskResponse = await axios.post(`${process.env.AI_SERVICE_URL}/calculate-risk`, {
      city, workingZone, averageDailyIncome
    }).catch(() => ({ data: { riskScore: 50 } }));

    const worker = new Worker({
      name, phone, email, city, deliveryPlatform, workingZone,
      averageDailyIncome, upiId, riskScore: riskResponse.data.riskScore
    });

    await worker.save();
    res.status(201).json({ message: 'Worker registered successfully', worker });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getWorkerProfile = async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id);
    if (!worker) {
      return res.status(404).json({ error: 'Worker not found' });
    }
    res.json(worker);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};

exports.getAllWorkers = async (req, res) => {
  try {
    const workers = await Worker.find().sort({ createdAt: -1 });
    res.json(workers);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
};
