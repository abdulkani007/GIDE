const mongoose = require('mongoose');
require('dotenv').config();

const Worker = require('./src/models/Worker');
const Policy = require('./src/models/Policy');
const Claim = require('./src/models/Claim');
const Disruption = require('./src/models/Disruption');

const mockWorkers = [
  {
    name: 'Rajesh Kumar',
    phone: '9876543210',
    email: 'rajesh@example.com',
    city: 'Mumbai',
    deliveryPlatform: 'Swiggy',
    workingZone: 'West',
    averageDailyIncome: 800,
    upiId: 'rajesh@paytm',
    riskScore: 65
  },
  {
    name: 'Amit Sharma',
    phone: '9876543211',
    email: 'amit@example.com',
    city: 'Bangalore',
    deliveryPlatform: 'Zomato',
    workingZone: 'South',
    averageDailyIncome: 900,
    upiId: 'amit@paytm',
    riskScore: 45
  },
  {
    name: 'Priya Singh',
    phone: '9876543212',
    email: 'priya@example.com',
    city: 'Delhi',
    deliveryPlatform: 'Swiggy',
    workingZone: 'North',
    averageDailyIncome: 750,
    upiId: 'priya@paytm',
    riskScore: 58
  },
  {
    name: 'Vikram Patel',
    phone: '9876543213',
    email: 'vikram@example.com',
    city: 'Chennai',
    deliveryPlatform: 'Zomato',
    workingZone: 'Central',
    averageDailyIncome: 700,
    upiId: 'vikram@paytm',
    riskScore: 52
  },
  {
    name: 'Suresh Reddy',
    phone: '9876543214',
    email: 'suresh@example.com',
    city: 'Hyderabad',
    deliveryPlatform: 'Swiggy',
    workingZone: 'East',
    averageDailyIncome: 850,
    upiId: 'suresh@paytm',
    riskScore: 48
  }
];

const seedDatabase = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Worker.deleteMany({});
    await Policy.deleteMany({});
    await Claim.deleteMany({});
    await Disruption.deleteMany({});
    console.log('Cleared existing data');

    // Insert workers
    const workers = await Worker.insertMany(mockWorkers);
    console.log(`Inserted ${workers.length} workers`);

    // Create policies for some workers
    const policies = [];
    for (let i = 0; i < 3; i++) {
      const worker = workers[i];
      const startDate = new Date();
      const endDate = new Date();
      endDate.setDate(endDate.getDate() + 7);

      policies.push({
        workerId: worker._id,
        weeklyPremium: 30 + Math.floor(worker.riskScore / 10) * 5,
        coverageLimit: worker.averageDailyIncome * 7,
        startDate,
        endDate,
        riskScore: worker.riskScore,
        status: 'active'
      });
    }
    await Policy.insertMany(policies);
    console.log(`Inserted ${policies.length} policies`);

    // Create some disruptions
    const disruptions = [
      {
        city: 'Mumbai',
        date: new Date(),
        disruptionType: 'rainfall',
        value: 85,
        triggered: true
      },
      {
        city: 'Delhi',
        date: new Date(),
        disruptionType: 'pollution',
        value: 350,
        triggered: true
      }
    ];
    await Disruption.insertMany(disruptions);
    console.log(`Inserted ${disruptions.length} disruptions`);

    // Create sample claims
    const claims = [
      {
        workerId: workers[0]._id,
        policyId: policies[0]._id,
        disruptionType: 'rainfall',
        triggerValue: 85,
        lostHours: 6,
        payoutAmount: 600,
        status: 'approved',
        fraudScore: 15,
        location: { latitude: 19.0760, longitude: 72.8777 }
      },
      {
        workerId: workers[1]._id,
        policyId: policies[1]._id,
        disruptionType: 'pollution',
        triggerValue: 350,
        lostHours: 4,
        payoutAmount: 450,
        status: 'paid',
        fraudScore: 10,
        location: { latitude: 12.9716, longitude: 77.5946 }
      }
    ];
    await Claim.insertMany(claims);
    console.log(`Inserted ${claims.length} claims`);

    console.log('\nMock data seeded successfully!');
    console.log('\nSample Worker IDs:');
    workers.forEach(w => console.log(`${w.name}: ${w._id}`));

    mongoose.connection.close();
  } catch (error) {
    console.error('Error seeding database:', error);
    process.exit(1);
  }
};

seedDatabase();
