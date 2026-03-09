const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const cron = require('node-cron');
require('dotenv').config();

const workerRoutes = require('./src/routes/workerRoutes');
const policyRoutes = require('./src/routes/policyRoutes');
const claimRoutes = require('./src/routes/claimRoutes');
const adminRoutes = require('./src/routes/adminRoutes');
const { checkParametricTriggers } = require('./src/utils/triggerService');

const app = express();

app.use(cors());
app.use(express.json());

mongoose.connect(process.env.MONGODB_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.error('MongoDB connection error:', err));

app.use('/api/workers', workerRoutes);
app.use('/api/policies', policyRoutes);
app.use('/api/claims', claimRoutes);
app.use('/api/admin', adminRoutes);

app.get('/health', (req, res) => {
  res.json({ status: 'OK', timestamp: new Date() });
});

cron.schedule('0 * * * *', async () => {
  console.log('Running parametric trigger check...');
  await checkParametricTriggers();
});

const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});
