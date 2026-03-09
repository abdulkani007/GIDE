const express = require('express');
const router = express.Router();
const workerController = require('../controllers/workerController');

router.post('/register', workerController.registerWorker);
router.get('/:id', workerController.getWorkerProfile);
router.get('/', workerController.getAllWorkers);

module.exports = router;
