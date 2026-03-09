const express = require('express');
const router = express.Router();
const claimController = require('../controllers/claimController');

router.post('/create', claimController.createClaim);
router.get('/worker/:workerId', claimController.getWorkerClaims);
router.post('/payout/:claimId', claimController.processPayout);
router.get('/all', claimController.getAllClaims);

module.exports = router;
