const express = require('express');
const router = express.Router();
const policyController = require('../controllers/policyController');

router.post('/activate', policyController.activatePolicy);
router.get('/active/:workerId', policyController.getActivePolicy);
router.get('/worker/:workerId', policyController.getWorkerPolicies);

module.exports = router;
