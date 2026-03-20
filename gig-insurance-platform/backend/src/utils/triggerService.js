const axios = require('axios');
const Disruption = require('../models/Disruption');
const Policy = require('../models/Policy');
const Worker = require('../models/Worker');
const Claim = require('../models/Claim');

const THRESHOLDS = { rainfall: 70, pollution: 300 };

const CITY_COORDS = {
  Mumbai: { lat: 19.076, lon: 72.877 },
  Bangalore: { lat: 12.971, lon: 77.594 },
  Delhi: { lat: 28.613, lon: 77.209 },
  Chennai: { lat: 13.082, lon: 80.270 },
  Kolkata: { lat: 22.572, lon: 88.363 },
  Hyderabad: { lat: 17.385, lon: 78.486 },
  Pune: { lat: 18.520, lon: 73.856 }
};

const fetchDisruptionData = async (city) => {
  const coords = CITY_COORDS[city] || { lat: 20, lon: 77 };
  try {
    const [weatherRes, pollutionRes] = await Promise.all([
      axios.get(`https://api.openweathermap.org/data/2.5/weather?lat=${coords.lat}&lon=${coords.lon}&appid=${process.env.WEATHER_API_KEY}`).catch(() => null),
      axios.get(`https://api.openweathermap.org/data/2.5/air_pollution?lat=${coords.lat}&lon=${coords.lon}&appid=${process.env.POLLUTION_API_KEY}`).catch(() => null)
    ]);

    const rainfall = weatherRes?.data?.rain?.['1h'] || 0;
    // OpenWeather AQI is 1-5; multiply to get approximate AQI scale
    const aqiRaw = pollutionRes?.data?.list?.[0]?.main?.aqi || 1;
    const aqi = aqiRaw * 60;

    return { rainfall, aqi };
  } catch {
    return { rainfall: 0, aqi: 0 };
  }
};

const createDisruptionAndClaims = async (city, disruptionType, value) => {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const exists = await Disruption.findOne({ city, disruptionType, date: { $gte: today } });
  if (exists) return;

  await Disruption.create({ city, date: new Date(), disruptionType, value, triggered: true });

  const workers = await Worker.find({ city });
  for (const worker of workers) {
    const activePolicy = await Policy.findOne({ workerId: worker._id, status: 'active', endDate: { $gte: new Date() } });
    if (!activePolicy) continue;

    const lostHours = disruptionType === 'rainfall' && value > 100 ? 8 : 4;
    const payoutAmount = Math.min((worker.averageDailyIncome / 8) * lostHours, activePolicy.coverageLimit);

    await Claim.create({
      workerId: worker._id,
      policyId: activePolicy._id,
      disruptionType,
      triggerValue: value,
      lostHours,
      payoutAmount,
      status: 'approved',
      fraudScore: 0,
      fraudFlag: 'SAFE',
      location: CITY_COORDS[city] ? { latitude: CITY_COORDS[city].lat, longitude: CITY_COORDS[city].lon } : undefined
    });

    console.log(`Auto-claim created for ${worker.name} in ${city} (${disruptionType}: ${value})`);
  }
};

exports.checkParametricTriggers = async () => {
  try {
    const activePolicies = await Policy.find({ status: 'active', endDate: { $gte: new Date() } }).populate('workerId');
    const cities = [...new Set(activePolicies.map(p => p.workerId?.city).filter(Boolean))];

    for (const city of cities) {
      const { rainfall, aqi } = await fetchDisruptionData(city);
      if (rainfall > THRESHOLDS.rainfall) await createDisruptionAndClaims(city, 'rainfall', rainfall);
      if (aqi > THRESHOLDS.pollution) await createDisruptionAndClaims(city, 'pollution', aqi);
    }

    console.log(`Trigger check done. Cities checked: ${cities.join(', ')}`);
  } catch (err) {
    console.error('Trigger check error:', err.message);
  }
};
