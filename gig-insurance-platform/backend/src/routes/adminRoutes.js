const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const adminController = require('../controllers/adminController');
const { authenticateAdmin } = require('../middleware/auth');

router.post('/login', (req, res) => {
  const { username, password } = req.body;
  if (username !== 'admin123' || password !== 'abbu007')
    return res.status(401).json({ error: 'Invalid admin credentials' });
  const token = jwt.sign({ role: 'admin', username }, process.env.JWT_SECRET, { expiresIn: '8h' });
  res.json({ token });
});

router.get('/dashboard', authenticateAdmin, adminController.getDashboardStats);
router.get('/disruptions', authenticateAdmin, adminController.getDisruptionStats);
router.get('/analytics', authenticateAdmin, adminController.getAnalyticsData);
router.get('/workers', authenticateAdmin, adminController.getAllWorkersAdmin);

module.exports = router;
