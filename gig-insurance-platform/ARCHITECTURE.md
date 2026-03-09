# System Architecture

## Overview

The AI-Powered Parametric Insurance Platform follows a microservices architecture with three main components:

```
┌─────────────┐
│   Frontend  │ (React + Tailwind)
│  Port 3000  │
└──────┬──────┘
       │
       │ HTTP/REST
       │
┌──────▼──────┐
│   Backend   │ (Node.js + Express)
│  Port 5000  │
└──────┬──────┘
       │
       ├─────────────┐
       │             │
┌──────▼──────┐ ┌───▼────────┐
│   MongoDB   │ │ AI Service │ (Python Flask)
│  Port 27017 │ │ Port 5001  │
└─────────────┘ └────────────┘
       │             │
       │             │
┌──────▼─────────────▼──────┐
│   External APIs           │
│ - OpenWeather (Weather)   │
│ - OpenWeather (Pollution) │
└───────────────────────────┘
```

## Component Details

### 1. Frontend (React)

**Purpose**: User interface for workers and admins

**Key Pages**:
- Register: Worker registration form
- Dashboard: Worker's personal dashboard
- AdminDashboard: Admin monitoring panel

**State Management**: React Hooks (useState, useEffect)

**API Communication**: Axios

### 2. Backend (Node.js + Express)

**Purpose**: Business logic, API endpoints, data management

**Key Modules**:

#### Models (MongoDB Schemas)
- Worker: User profiles
- Policy: Insurance policies
- Claim: Claim records
- Disruption: Environmental events

#### Controllers
- workerController: Registration, profile management
- policyController: Policy activation, management
- claimController: Claim processing, payouts
- adminController: Dashboard statistics

#### Utils
- fraudDetection: Fraud scoring algorithm
- triggerService: Parametric trigger monitoring

**Cron Jobs**:
- Runs every hour to check weather/pollution data
- Auto-generates claims when thresholds exceeded

### 3. AI Service (Python Flask)

**Purpose**: Machine learning risk assessment

**Endpoints**:
- POST /calculate-risk: Returns risk score

**ML Model**:
- Algorithm: Random Forest Regressor
- Features: City score, zone score, income factor
- Output: Risk score (0-100)

**Training Data**: 1000 synthetic samples

### 4. Database (MongoDB)

**Collections**:
- workers: Worker profiles
- policies: Insurance policies
- claims: Claim records
- disruptions: Environmental events

**Indexes**:
- Worker: email, phone (unique)
- Policy: workerId, status, endDate
- Claim: workerId, status

## Data Flow

### Worker Registration Flow

```
User → Frontend → POST /api/workers/register → Backend
                                                   ↓
                                          POST /calculate-risk → AI Service
                                                   ↓
                                              Save to MongoDB
                                                   ↓
                                          Return worker profile
```

### Policy Activation Flow

```
User → Frontend → POST /api/policies/activate → Backend
                                                    ↓
                                           Check active policy
                                                    ↓
                                           Get updated risk score
                                                    ↓
                                           Calculate premium
                                                    ↓
                                           Create policy record
                                                    ↓
                                           Return policy details
```

### Parametric Trigger Flow

```
Cron Job (hourly) → triggerService
                         ↓
                    Fetch weather/pollution data
                         ↓
                    Check thresholds
                         ↓
                    Create disruption record
                         ↓
                    Find workers with active policies
                         ↓
                    Auto-generate claims
                         ↓
                    Calculate payouts
```

### Claim Processing Flow

```
Claim Created → Fraud Detection
                     ↓
                Check duplicate claims
                     ↓
                Check claim frequency
                     ↓
                Validate GPS location
                     ↓
                Calculate fraud score
                     ↓
           Fraud Score < 30 → Auto-approve
           Fraud Score 30-70 → Pending review
           Fraud Score > 70 → Auto-reject
```

## Security Considerations

1. **Input Validation**: All API inputs validated
2. **Fraud Detection**: Multi-factor fraud scoring
3. **GPS Validation**: Location verification
4. **Rate Limiting**: Prevent abuse (to be implemented)
5. **Authentication**: JWT tokens (to be implemented)

## Scalability

### Current Limitations
- Single server deployment
- In-memory cron jobs
- No load balancing

### Future Improvements
- Microservices with Docker
- Message queue (RabbitMQ/Kafka)
- Redis caching
- Horizontal scaling
- CDN for frontend

## API Rate Limits

- OpenWeather API: 60 calls/minute (free tier)
- Backend: No limits (to be implemented)

## Error Handling

- All API endpoints return consistent error format
- Frontend displays user-friendly error messages
- Backend logs errors to console
- Database connection retry logic

## Monitoring

### Current
- Console logs
- MongoDB logs

### Recommended
- Application Performance Monitoring (APM)
- Error tracking (Sentry)
- Log aggregation (ELK stack)
- Uptime monitoring

## Deployment

### Development
- Local MongoDB
- Node.js dev server
- React dev server
- Python Flask debug mode

### Production (Recommended)
- MongoDB Atlas (cloud)
- Backend: AWS EC2 / Heroku
- Frontend: Vercel / Netlify
- AI Service: AWS Lambda / Google Cloud Run

## Environment Variables

### Backend
- MONGODB_URI
- WEATHER_API_KEY
- POLLUTION_API_KEY
- AI_SERVICE_URL
- JWT_SECRET

### Frontend
- REACT_APP_API_URL

### AI Service
- (None required)

## Testing Strategy

### Unit Tests
- Model validation
- Controller logic
- Fraud detection algorithm

### Integration Tests
- API endpoints
- Database operations
- External API calls

### E2E Tests
- User registration flow
- Policy activation flow
- Claim processing flow

## Performance Metrics

### Target Metrics
- API response time: < 200ms
- Page load time: < 2s
- Risk calculation: < 500ms
- Claim processing: < 1s

### Current Performance
- Not benchmarked (prototype stage)

## Backup Strategy

### Database
- Daily automated backups
- Point-in-time recovery
- Backup retention: 30 days

### Code
- Git version control
- GitHub repository
- Branch protection rules
