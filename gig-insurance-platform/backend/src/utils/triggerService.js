const axios = require('axios');
const Disruption = require('../models/Disruption');
const Policy = require('../models/Policy');
const Worker = require('../models/Worker');
const Claim = require('../models/Claim');

const THRESHOLDS = {
  rainfall: 70,
  pollution: 300,
  flood: 1
};

const fetchDisruptionData = async (city) => {
  try {
    const weatherResponse = await axios.get(
      `https://api.openweathermap.org/data/2.5/weather?q=${city}&appid=${process.env.WEATHER_API_KEY}`
    ).catch(() => null);

    const pollutionResponse = await axios.get(
      `https://api.openweathermap.org/data/2.5/air_pollution?lat=${weatherResponse?.data?.coord?.lat || 0}&lon=${weatherResponse?.data?.coord?.lon || 0}&appid=${process.env.POLLUTION_API_KEY}`
    ).catch(() => null);

    const rainfall = weatherResponse?.data?.rain?.['1h'] || 0;
    const aqi = pollutionResponse?.data?.list?.[0]?.main?.aqi * 50 || 0;

    return { rainfall, aqi };
  } catch (error) {
    console.error('Error fetching disruption data:', error.message);
    return { rainfall: 0, aqi: 0 };
  }
};

exports.checkParametricTriggers = async () => {
  try {
    const activePolicies = await Policy.find({ status: 'active', endDate: { $gte: new Date() } }).populate('workerId');
    const cities = [...new Set(activePolicies.map(p => p.workerId.city))];

    for (const city of cities) {
      const { rainfall, aqi } = await fetchDisruptionData(city);

      if (rainfall > THRESHOLDS.rainfall) {
        await createDisruptionAndClaims(city, 'rainfall', rainfall);
      }

      if (aqi > THRESHOLDS.pollution) {
        await createDisruptionAndClaims(city, 'pollution', aqi);
      }
    }

    console.log('Parametric trigger check completed');
  } catch (error) {
    console.error('Error in parametric trigger check:', error);
  }
};

const createDisruptionAndClaims = async (city, disruptionType, value) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    
    const existingDisruption = await Disruption.findOne({
      city, disruptionType, date: { $gte: today }
    });

    if (existingDisruption) {
      return;
    }

    const disruption = new Disruption({
      city, date: new Date(), disruptionType, value, triggered: true
    });
    await disruption.save();

    const workers = await Worker.find({ city });
    
    for (const worker of workers) {
      const activePolicy = await Policy.findOne({
        workerId: worker._id, status: 'active', endDate: { $gte: new Date() }
      });

      if (activePolicy) {
        let lostHours = 4;
        if (disruptionType === 'rainfall' && value > 100) lostHours = 8;
        if (disruptionType === 'pollution' && value > 400) lostHours = 6;

        const hourlyIncome = worker.averageDailyIncome / 8;
        const payoutAmount = Math.min(hourlyIncome * lostHours, activePolicy.coverageLimit);

        const claim = new Claim({
          workerId: worker._id,
          policyId: activePolicy._id,
          disruptionType,
          triggerValue: value,
          lostHours,
          payoutAmount,
          status: 'approved',
          fraudScore: 0
        });

        await claim.save();
        console.log(`Auto-claim created for worker ${worker.name} in ${city}`);
      }
    }
  } catch (error) {
    console.error('Error creating disruption and claims:', error);
  }
};
