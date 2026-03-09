# Complete Setup Guide - Step by Step

## Quick Start (Windows)

### Option 1: Automated Setup

1. Open Command Prompt in project root
2. Run: `start.bat`
3. Wait for all services to start
4. Open browser: http://localhost:3000

### Option 2: Manual Setup

Follow the steps below for detailed setup.

---

## Detailed Setup Instructions

### Step 1: Install Prerequisites

#### 1.1 Install Node.js
- Download from: https://nodejs.org/
- Version: 16.x or higher
- Verify: `node --version`

#### 1.2 Install Python
- Download from: https://www.python.org/
- Version: 3.8 or higher
- Verify: `python --version`

#### 1.3 Install MongoDB
- Download from: https://www.mongodb.com/try/download/community
- Install MongoDB Community Edition
- Add MongoDB to PATH

#### 1.4 Get OpenWeather API Key
- Sign up: https://openweathermap.org/api
- Navigate to API Keys section
- Copy your API key

---

### Step 2: Setup Backend

```bash
# Navigate to backend folder
cd backend

# Install dependencies
npm install

# Create .env file (already exists, just update values)
# Edit .env and add your OpenWeather API key
```

Update `.env` file:
```
PORT=5000
MONGODB_URI=mongodb://localhost:27017/gig-insurance
JWT_SECRET=your_jwt_secret_key_here
WEATHER_API_KEY=YOUR_OPENWEATHER_API_KEY_HERE
POLLUTION_API_KEY=YOUR_OPENWEATHER_API_KEY_HERE
AI_SERVICE_URL=http://localhost:5001
NODE_ENV=development
```

---

### Step 3: Setup AI Service

```bash
# Navigate to ai-service folder
cd ai-service

# Install Python dependencies
pip install -r requirements.txt

# Train the ML model
python train_model.py
```

You should see:
```
Model R² Score: 0.XXXX
Model saved successfully!
```

---

### Step 4: Setup Frontend

```bash
# Navigate to frontend folder
cd frontend

# Install dependencies
npm install
```

The `.env` file is already configured with:
```
REACT_APP_API_URL=http://localhost:5000/api
```

---

### Step 5: Start MongoDB

Open a new terminal and run:
```bash
mongod
```

Keep this terminal open. MongoDB should start on port 27017.

---

### Step 6: Seed Demo Data (Optional)

```bash
# In backend folder
cd backend
node seedData.js
```

This creates 5 sample workers with policies and claims.

---

### Step 7: Start All Services

#### Terminal 1 - Backend
```bash
cd backend
npm start
```
Backend runs on: http://localhost:5000

#### Terminal 2 - AI Service
```bash
cd ai-service
python app.py
```
AI Service runs on: http://localhost:5001

#### Terminal 3 - Frontend
```bash
cd frontend
npm start
```
Frontend runs on: http://localhost:3000

---

## Verification Steps

### 1. Check Backend Health
Open browser: http://localhost:5000/health

Expected response:
```json
{
  "status": "OK",
  "timestamp": "2024-01-01T00:00:00.000Z"
}
```

### 2. Check AI Service Health
Open browser: http://localhost:5001/health

Expected response:
```json
{
  "status": "OK",
  "model_loaded": true
}
```

### 3. Check Frontend
Open browser: http://localhost:3000

You should see the Worker Registration page.

---

## Testing the Application

### Test 1: Register a Worker

1. Go to http://localhost:3000
2. Fill in the registration form:
   - Name: Test Worker
   - Phone: 9999999999
   - Email: test@example.com
   - City: Mumbai
   - Platform: Swiggy
   - Zone: West
   - Daily Income: 800
   - UPI ID: test@paytm
3. Click "Register"
4. You'll be redirected to Dashboard

### Test 2: Activate Policy

1. On Dashboard, click "Activate Weekly Coverage"
2. View your policy details:
   - Weekly Premium (₹30-50)
   - Coverage Limit
   - Start/End dates

### Test 3: View Admin Dashboard

1. Go to http://localhost:3000/admin
2. View statistics:
   - Total workers
   - Active policies
   - Premiums collected
   - Claims paid

### Test 4: Create Manual Claim (API Test)

Use Postman or curl:

```bash
curl -X POST http://localhost:5000/api/claims/create \
  -H "Content-Type: application/json" \
  -d '{
    "workerId": "YOUR_WORKER_ID",
    "disruptionType": "rainfall",
    "triggerValue": 85,
    "lostHours": 6,
    "location": {
      "latitude": 19.0760,
      "longitude": 72.8777
    }
  }'
```

---

## Common Issues & Solutions

### Issue 1: MongoDB Connection Failed

**Error**: `MongoServerError: connect ECONNREFUSED`

**Solution**:
- Ensure MongoDB is running: `mongod`
- Check MongoDB is on port 27017
- Verify MONGODB_URI in backend/.env

### Issue 2: AI Service Not Found

**Error**: `ECONNREFUSED localhost:5001`

**Solution**:
- Ensure AI service is running: `python app.py`
- Check port 5001 is not in use
- Verify AI_SERVICE_URL in backend/.env

### Issue 3: Frontend Can't Connect to Backend

**Error**: Network error in browser console

**Solution**:
- Ensure backend is running on port 5000
- Check REACT_APP_API_URL in frontend/.env
- Disable browser CORS extensions

### Issue 4: Model Not Found

**Error**: `FileNotFoundError: models/risk_model.pkl`

**Solution**:
- Run: `python train_model.py` in ai-service folder
- Ensure models/ directory exists

### Issue 5: Port Already in Use

**Error**: `EADDRINUSE: address already in use`

**Solution**:
- Kill process on that port:
  - Windows: `netstat -ano | findstr :5000` then `taskkill /PID <PID> /F`
  - Mac/Linux: `lsof -ti:5000 | xargs kill -9`

---

## API Testing with Postman

### Import Collection

Create a Postman collection with these endpoints:

#### 1. Register Worker
```
POST http://localhost:5000/api/workers/register
Body (JSON):
{
  "name": "Test Worker",
  "phone": "9999999999",
  "email": "test@example.com",
  "city": "Mumbai",
  "deliveryPlatform": "Swiggy",
  "workingZone": "West",
  "averageDailyIncome": 800,
  "upiId": "test@paytm"
}
```

#### 2. Activate Policy
```
POST http://localhost:5000/api/policies/activate
Body (JSON):
{
  "workerId": "WORKER_ID_FROM_STEP_1"
}
```

#### 3. Get Active Policy
```
GET http://localhost:5000/api/policies/active/WORKER_ID
```

#### 4. Create Claim
```
POST http://localhost:5000/api/claims/create
Body (JSON):
{
  "workerId": "WORKER_ID",
  "disruptionType": "rainfall",
  "triggerValue": 85,
  "lostHours": 6,
  "location": {
    "latitude": 19.0760,
    "longitude": 72.8777
  }
}
```

#### 5. Get Dashboard Stats
```
GET http://localhost:5000/api/admin/dashboard
```

---

## Demo Workflow

### Complete User Journey

1. **Register Worker**
   - Open http://localhost:3000
   - Fill registration form
   - Submit

2. **View Dashboard**
   - See worker profile
   - View risk score
   - No active policy yet

3. **Activate Policy**
   - Click "Activate Weekly Coverage"
   - View premium calculation
   - Policy activated

4. **Simulate Disruption**
   - Backend cron job checks weather (runs hourly)
   - Or manually trigger via API

5. **View Claim**
   - Claim auto-generated
   - Fraud score calculated
   - Status: approved/pending/rejected

6. **Process Payout**
   - Admin dashboard
   - Click "Process Payout"
   - Status changes to "paid"

---

## Production Deployment Checklist

- [ ] Set strong JWT_SECRET
- [ ] Use MongoDB Atlas (cloud database)
- [ ] Add rate limiting
- [ ] Implement authentication
- [ ] Add HTTPS
- [ ] Set up error monitoring (Sentry)
- [ ] Configure CORS properly
- [ ] Add input sanitization
- [ ] Implement logging
- [ ] Set up CI/CD pipeline
- [ ] Add unit tests
- [ ] Add integration tests
- [ ] Configure environment variables
- [ ] Set up backup strategy
- [ ] Add API documentation (Swagger)

---

## Performance Optimization

### Backend
- Add Redis caching
- Implement connection pooling
- Use PM2 for process management
- Enable compression middleware

### Frontend
- Code splitting
- Lazy loading
- Image optimization
- Service worker for PWA

### Database
- Add indexes on frequently queried fields
- Use aggregation pipelines
- Implement pagination

---

## Monitoring & Logging

### Recommended Tools
- **Application Monitoring**: New Relic, Datadog
- **Error Tracking**: Sentry
- **Logging**: Winston, Morgan
- **Uptime Monitoring**: UptimeRobot

### Key Metrics to Track
- API response times
- Error rates
- Database query performance
- Fraud detection accuracy
- Claim processing time

---

## Support

For issues or questions:
1. Check this guide first
2. Review README.md
3. Check ARCHITECTURE.md for system design
4. Review error logs in terminal

---

## Next Steps

After successful setup:
1. Explore the codebase
2. Customize UI with your branding
3. Add more cities and zones
4. Enhance fraud detection
5. Integrate real payment gateway
6. Add SMS/Email notifications
7. Build mobile app

---

## Hackathon Presentation Tips

### Demo Flow
1. Show worker registration (30 sec)
2. Activate policy and explain risk scoring (1 min)
3. Simulate disruption and show auto-claim (1 min)
4. Show admin dashboard with stats (30 sec)
5. Explain fraud detection (30 sec)

### Key Talking Points
- **Problem**: Gig workers lose income during disruptions
- **Solution**: Parametric insurance with AI risk assessment
- **Innovation**: Automated triggers, fraud detection, ML-based pricing
- **Impact**: Financial security for 5M+ gig workers in India

### Technical Highlights
- Microservices architecture
- Real-time parametric triggers
- ML-based risk assessment
- Fraud detection with multiple checks
- Scalable and production-ready

Good luck with your hackathon! 🚀
