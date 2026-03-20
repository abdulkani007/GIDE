const Worker = require('../models/Worker');
const jwt = require('jsonwebtoken');
const axios = require('axios');

const signToken = (id) =>
  jwt.sign({ id, role: 'worker' }, process.env.JWT_SECRET, { expiresIn: '7d' });

exports.registerWorker = async (req, res) => {
  try {
    const { name, phone, email, password, city, deliveryPlatform, workingZone, averageDailyIncome, upiId } = req.body;

    if (await Worker.findOne({ $or: [{ email }, { phone }] }))
      return res.status(400).json({ error: 'Worker already registered with this email or phone' });

    const riskRes = await axios.post(`${process.env.AI_SERVICE_URL}/calculate-risk`, {
      city, workingZone, averageDailyIncome
    }).catch(() => ({ data: { riskScore: 50 } }));

    const worker = await Worker.create({
      name, phone, email, password, city, deliveryPlatform,
      workingZone, averageDailyIncome, upiId,
      riskScore: riskRes.data.riskScore
    });

    const token = signToken(worker._id);
    const workerObj = worker.toObject();
    delete workerObj.password;
    res.status(201).json({ token, worker: workerObj });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.loginWorker = async (req, res) => {
  try {
    const { phone, password } = req.body;
    const worker = await Worker.findOne({ phone });
    if (!worker || !(await worker.comparePassword(password)))
      return res.status(401).json({ error: 'Invalid phone or password' });

    const token = signToken(worker._id);
    const workerObj = worker.toObject();
    delete workerObj.password;
    res.json({ token, worker: workerObj });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getWorkerProfile = async (req, res) => {
  try {
    const worker = await Worker.findById(req.params.id).select('-password');
    if (!worker) return res.status(404).json({ error: 'Worker not found' });
    res.json(worker);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

exports.getAllWorkers = async (req, res) => {
  try {
    const workers = await Worker.find().select('-password').sort({ createdAt: -1 });
    res.json(workers);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};
