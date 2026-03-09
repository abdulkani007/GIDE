# AI-Powered Parametric Insurance Platform for Gig Delivery Workers

A complete hackathon prototype that protects gig workers from income loss caused by external disruptions (rain, floods, pollution, curfews).

## Features

- **Worker Registration**: Register delivery workers with profile details
- **Weekly Insurance Policies**: Activate weekly coverage with dynamic premiums
- **AI Risk Assessment**: ML-based risk scoring using city, zone, and income data
- **Parametric Triggers**: Automatic claim generation when disruption thresholds are crossed
- **Fraud Detection**: GPS validation, duplicate claim prevention, anomaly detection
- **Claims Management**: Automated claim processing and payout simulation
- **Worker Dashboard**: View active coverage, claims history, and payouts
- **Admin Dashboard**: Monitor workers, premiums, claims, and fraud alerts

## Tech Stack

- **Frontend**: React + Tailwind CSS
- **Backend**: Node.js + Express
- **Database**: MongoDB
- **AI Service**: Python (Flask + Scikit-learn)
- **APIs**: OpenWeather API (weather & pollution data)

## Project Structure

```
gig-insurance-platform/
├── backend/
│   ├── src/
│   │   ├── models/          # MongoDB schemas
│   │   ├── controllers/     # Business logic
│   │   ├── routes/          # API routes
│   │   └── utils/           # Fraud detection, triggers
│   ├── server.js
│   └── package.json
├── frontend/
│   ├── src/
│   │   ├── pages/           # React pages
│   │   ├── services/        # API calls
│   │   └── App.js
│   └── package.json
└── ai-service/
    ├── app.py               # Flask API
    ├── train_model.py       # ML model training
    └── requirements.txt
```

## Setup Instructions

### Prerequisites

- Node.js (v16+)
- Python (v3.8+)
- MongoDB (v5+)
- OpenWeather API Key (free tier)

### Step 1: Install MongoDB

Download and install MongoDB from https://www.mongodb.com/try/download/community

Start MongoDB:
```bash
mongod
```

### Step 2: Get OpenWeather API Key

1. Sign up at https://openweathermap.org/api
2. Get your free API key
3. Update backend/.env file

### Step 3: Setup Backend

```bash
cd backend
npm install
```

Update `.env` file with your credentials:
```
MONGODB_URI=mongodb://localhost:27017/gig-insurance
WEATHER_API_KEY=your_api_key_here
POLLUTION_API_KEY=your_api_key_here
AI_SERVICE_URL=http://localhost:5001
```

Start backend server:
```bash
npm start
```

Backend runs on http://localhost:5000

### Step 4: Setup AI Service

```bash
cd ai-service
pip install -r requirements.txt
```

Train the ML model:
```bash
python train_model.py
```

Start AI service:
```bash
python app.py
```

AI service runs on http://localhost:5001

### Step 5: Setup Frontend

```bash
cd frontend
npm install
```

Start frontend:
```bash
npm start
```

Frontend runs on http://localhost:3000

## Usage Guide

### 1. Register a Worker

- Navigate to http://localhost:3000
- Fill in worker details:
  - Name, Phone, Email
  - City (Mumbai, Bangalore, Delhi, etc.)
  - Delivery Platform (Swiggy, Zomato)
  - Working Zone (North, South, East, West, Central)
  - Average Daily Income
  - UPI ID
- Click "Register"

### 2. Activate Weekly Policy

- After registration, go to Dashboard
- View your risk score and premium calculation
- Click "Activate Weekly Coverage"
- Policy details will show:
  - Weekly Premium: ₹30-50 (based on risk)
  - Coverage Limit: 7 days of income
  - Start/End dates

### 3. Parametric Triggers (Automatic)

The system checks weather/pollution data every hour:
- **Rainfall > 70mm**: Auto-generates claims
- **AQI > 300**: Auto-generates claims
- **Flood Alert**: Auto-generates claims

Claims are automatically approved and payouts calculated.

### 4. View Claims

- Dashboard shows all claims with:
  - Disruption type
  - Lost hours
  - Payout amount
  - Status (pending/approved/paid)

### 5. Admin Dashboard

- Navigate to http://localhost:3000/admin
- View statistics:
  - Total workers
  - Active policies
  - Premiums collected
  - Claims paid
  - Fraud alerts
- Process payouts for approved claims

## API Endpoints

### Workers
- `POST /api/workers/register` - Register new worker
- `GET /api/workers/:id` - Get worker profile
- `GET /api/workers` - Get all workers

### Policies
- `POST /api/policies/activate` - Activate weekly policy
- `GET /api/policies/active/:workerId` - Get active policy
- `GET /api/policies/worker/:workerId` - Get all policies

### Claims
- `POST /api/claims/create` - Create claim
- `GET /api/claims/worker/:workerId` - Get worker claims
- `POST /api/claims/payout/:claimId` - Process payout
- `GET /api/claims/all` - Get all claims (admin)

### Admin
- `GET /api/admin/dashboard` - Dashboard statistics
- `GET /api/admin/disruptions` - Disruption statistics

### AI Service
- `POST /calculate-risk` - Calculate risk score

## Demo Data

### Sample Worker Registration

```json
{
  "name": "Rajesh Kumar",
  "phone": "9876543210",
  "email": "rajesh@example.com",
  "city": "Mumbai",
  "deliveryPlatform": "Swiggy",
  "workingZone": "West",
  "averageDailyIncome": 800,
  "upiId": "rajesh@paytm"
}
```

### Sample Claim Creation

```json
{
  "workerId": "worker_id_here",
  "disruptionType": "rainfall",
  "triggerValue": 85,
  "lostHours": 6,
  "location": {
    "latitude": 19.0760,
    "longitude": 72.8777
  }
}
```

## Fraud Detection Logic

The system calculates fraud scores based on:
- **Duplicate claims** (same day): +40 points
- **High frequency** (>2 claims/week): +30 points
- **Missing GPS data**: +20 points
- **City mismatch**: +30 points
- **Unusual lost hours** (>10h): +15 points

Fraud Score > 70 = Auto-reject claim

## Key Features Explained

### 1. AI Risk Assessment
- Uses Random Forest model
- Factors: City risk, zone risk, income level
- Dynamic premium calculation
- Risk score: 0-100

### 2. Parametric Triggers
- Automated monitoring via cron job
- Fetches real-time weather/pollution data
- Auto-generates claims when thresholds crossed
- No manual claim filing needed

### 3. Fraud Detection
- GPS location validation
- Duplicate claim prevention
- Frequency analysis
- Anomaly detection

### 4. Payout Simulation
- Formula: Lost Hours × Hourly Income
- Capped at policy coverage limit
- Mock UPI payout processing

## Testing the System

### Test Parametric Trigger Manually

You can manually create a disruption to test:

```bash
# Using MongoDB shell
use gig-insurance
db.disruptions.insertOne({
  city: "Mumbai",
  date: new Date(),
  disruptionType: "rainfall",
  value: 85,
  triggered: true
})
```

Then run the trigger check:
```bash
# In backend directory
node -e "require('./src/utils/triggerService').checkParametricTriggers()"
```

## Troubleshooting

### MongoDB Connection Error
- Ensure MongoDB is running: `mongod`
- Check connection string in .env

### AI Service Not Responding
- Ensure Python dependencies installed
- Train model first: `python train_model.py`
- Check port 5001 is available

### Frontend Not Loading
- Clear browser cache
- Check backend is running on port 5000
- Verify REACT_APP_API_URL in frontend/.env

## Future Enhancements

- Real-time GPS tracking integration
- SMS/Email notifications
- Payment gateway integration (Razorpay/Stripe)
- Mobile app (React Native)
- Advanced ML models (LSTM for time-series)
- Blockchain for claim transparency

## License

MIT License - Free for hackathon and educational use

## Contact

For questions or support, contact the development team.
