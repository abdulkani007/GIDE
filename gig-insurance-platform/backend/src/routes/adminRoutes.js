const express = require('express');
const router = express.Router();
const adminController = require('../controllers/adminController');

router.get('/dashboard', adminController.getDashboardStats);
router.get('/disruptions', adminController.getDisruptionStats);

module.exports = router;
