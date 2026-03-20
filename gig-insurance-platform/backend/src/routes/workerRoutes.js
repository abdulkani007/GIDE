const express = require('express');
const router = express.Router();
const workerController = require('../controllers/workerController');
const { authenticateWorker } = require('../middleware/auth');

router.post('/register', workerController.registerWorker);
router.post('/login', workerController.loginWorker);
router.get('/', authenticateWorker, workerController.getAllWorkers);
router.get('/:id', workerController.getWorkerProfile);

module.exports = router;
