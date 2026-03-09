# API Documentation

## Base URL
```
http://localhost:5000/api
```

---

## Workers API

### 1. Register Worker
**Endpoint:** `POST /workers/register`

**Request Body:**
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

**Response:**
```json
{
  "message": "Worker registered successfully",
  "worker": {
    "_id": "65abc123...",
    "name": "Rajesh Kumar",
    "riskScore": 65.5,
    ...
  }
}
```

### 2. Get Worker Profile
**Endpoint:** `GET /workers/:id`

**Response:**
```json
{
  "_id": "65abc123...",
  "name": "Rajesh Kumar",
  "city": "Mumbai",
  "riskScore": 65.5,
  ...
}
```

### 3. Get All Workers (Admin)
**Endpoint:** `GET /workers`

**Response:**
```json
[
  {
    "_id": "65abc123...",
    "name": "Rajesh Kumar",
    ...
  },
  ...
]
```

---

## Policies API

### 1. Activate Policy
**Endpoint:** `POST /policies/activate`

**Request Body:**
```json
{
  "workerId": "65abc123..."
}
```

**Response:**
```json
{
  "message": "Policy activated successfully",
  "policy": {
    "_id": "65def456...",
    "workerId": "65abc123...",
    "weeklyPremium": 35,
    "coverageLimit": 5600,
    "startDate": "2024-01-01T00:00:00.000Z",
    "endDate": "2024-01-08T00:00:00.000Z",
    "status": "active",
    "riskScore": 65.5
  }
}
```

### 2. Get Active Policy
**Endpoint:** `GET /policies/active/:workerId`

**Response:**
```json
{
  "_id": "65def456...",
  "workerId": {
    "_id": "65abc123...",
    "name": "Rajesh Kumar",
    ...
  },
  "weeklyPremium": 35,
  "coverageLimit": 5600,
  "status": "active",
  ...
}
```

### 3. Get All Worker Policies
**Endpoint:** `GET /policies/worker/:workerId`

**Response:**
```json
[
  {
    "_id": "65def456...",
    "weeklyPremium": 35,
    "status": "active",
    ...
  },
  ...
]
```

---

## Claims API

### 1. Create Claim
**Endpoint:** `POST /claims/create`

**Request Body:**
```json
{
  "workerId": "65abc123...",
  "disruptionType": "rainfall",
  "triggerValue": 85,
  "lostHours": 6,
  "location": {
    "latitude": 19.0760,
    "longitude": 72.8777
  }
}
```

**Response:**
```json
{
  "message": "Claim created successfully",
  "claim": {
    "_id": "65ghi789...",
    "workerId": "65abc123...",
    "policyId": "65def456...",
    "disruptionType": "rainfall",
    "triggerValue": 85,
    "lostHours": 6,
    "payoutAmount": 600,
    "status": "approved",
    "fraudScore": 15,
    "location": {
      "latitude": 19.0760,
      "longitude": 72.8777
    }
  }
}
```

### 2. Get Worker Claims
**Endpoint:** `GET /claims/worker/:workerId`

**Response:**
```json
[
  {
    "_id": "65ghi789...",
    "disruptionType": "rainfall",
    "payoutAmount": 600,
    "status": "approved",
    "fraudScore": 15,
    ...
  },
  ...
]
```

### 3. Process Payout
**Endpoint:** `POST /claims/payout/:claimId`

**Response:**
```json
{
  "message": "Payout processed successfully",
  "claim": {
    "_id": "65ghi789...",
    "status": "paid",
    "processedAt": "2024-01-01T12:00:00.000Z",
    ...
  }
}
```

### 4. Get All Claims (Admin)
**Endpoint:** `GET /claims/all`

**Response:**
```json
[
  {
    "_id": "65ghi789...",
    "workerId": {
      "name": "Rajesh Kumar",
      "city": "Mumbai",
      ...
    },
    "policyId": {...},
    "payoutAmount": 600,
    "status": "approved",
    ...
  },
  ...
]
```

---

## Admin API

### 1. Get Dashboard Statistics
**Endpoint:** `GET /admin/dashboard`

**Response:**
```json
{
  "totalWorkers": 25,
  "activePolicies": 18,
  "totalPremiumsCollected": 630,
  "totalClaimsPaid": 4500,
  "fraudAlerts": 3,
  "recentDisruptions": [
    {
      "_id": "65jkl012...",
      "city": "Mumbai",
      "disruptionType": "rainfall",
      "value": 85,
      "triggered": true,
      "createdAt": "2024-01-01T10:00:00.000Z"
    },
    ...
  ],
  "claimsByStatus": [
    { "_id": "approved", "count": 12 },
    { "_id": "paid", "count": 8 },
    { "_id": "pending", "count": 5 },
    { "_id": "rejected", "count": 2 }
  ]
}
```

### 2. Get Disruption Statistics
**Endpoint:** `GET /admin/disruptions`

**Response:**
```json
[
  {
    "_id": {
      "city": "Mumbai",
      "type": "rainfall"
    },
    "count": 5,
    "avgValue": 78.5,
    "maxValue": 95
  },
  ...
]
```

---

## AI Service API

### Base URL
```
http://localhost:5001
```

### 1. Calculate Risk Score
**Endpoint:** `POST /calculate-risk`

**Request Body:**
```json
{
  "city": "Mumbai",
  "workingZone": "West",
  "averageDailyIncome": 800
}
```

**Response:**
```json
{
  "riskScore": 65.5,
  "city": "Mumbai",
  "workingZone": "West"
}
```

### 2. Health Check
**Endpoint:** `GET /health`

**Response:**
```json
{
  "status": "OK",
  "model_loaded": true
}
```

---

## Error Responses

### 400 Bad Request
```json
{
  "error": "Worker already registered"
}
```

### 404 Not Found
```json
{
  "error": "Worker not found"
}
```

### 500 Internal Server Error
```json
{
  "error": "Database connection failed"
}
```

---

## Postman Collection

### Import Steps
1. Open Postman
2. Click "Import"
3. Copy-paste the JSON below

### Collection JSON
```json
{
  "info": {
    "name": "Gig Insurance Platform",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Workers",
      "item": [
        {
          "name": "Register Worker",
          "request": {
            "method": "POST",
            "header": [],
            "body": {
              "mode": "raw",
              "raw": "{\n  \"name\": \"Test Worker\",\n  \"phone\": \"9999999999\",\n  \"email\": \"test@example.com\",\n  \"city\": \"Mumbai\",\n  \"deliveryPlatform\": \"Swiggy\",\n  \"workingZone\": \"West\",\n  \"averageDailyIncome\": 800,\n  \"upiId\": \"test@paytm\"\n}",
              "options": {
                "raw": {
                  "language": "json"
                }
              }
            },
            "url": {
              "raw": "http://localhost:5000/api/workers/register",
              "protocol": "http",
              "host": ["localhost"],
              "port": "5000",
              "path": ["api", "workers", "register"]
            }
          }
        }
      ]
    }
  ]
}
```

---

## cURL Examples

### Register Worker
```bash
curl -X POST http://localhost:5000/api/workers/register \
  -H "Content-Type: application/json" \
  -d '{
    "name": "Test Worker",
    "phone": "9999999999",
    "email": "test@example.com",
    "city": "Mumbai",
    "deliveryPlatform": "Swiggy",
    "workingZone": "West",
    "averageDailyIncome": 800,
    "upiId": "test@paytm"
  }'
```

### Activate Policy
```bash
curl -X POST http://localhost:5000/api/policies/activate \
  -H "Content-Type: application/json" \
  -d '{
    "workerId": "YOUR_WORKER_ID"
  }'
```

### Create Claim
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

### Get Dashboard Stats
```bash
curl http://localhost:5000/api/admin/dashboard
```

---

## Testing Workflow

### 1. Complete User Journey

```bash
# Step 1: Register Worker
POST /api/workers/register
# Save workerId from response

# Step 2: Get Worker Profile
GET /api/workers/{workerId}

# Step 3: Activate Policy
POST /api/policies/activate
# Body: { "workerId": "..." }

# Step 4: Get Active Policy
GET /api/policies/active/{workerId}

# Step 5: Create Claim
POST /api/claims/create
# Body: { "workerId": "...", ... }

# Step 6: Get Worker Claims
GET /api/claims/worker/{workerId}

# Step 7: Process Payout (Admin)
POST /api/claims/payout/{claimId}

# Step 8: View Dashboard
GET /api/admin/dashboard
```

---

## Rate Limits

Currently no rate limits implemented.

**Recommended for Production:**
- 100 requests per minute per IP
- 1000 requests per hour per user

---

## Authentication

Currently no authentication required.

**Recommended for Production:**
- JWT tokens
- API keys for external services
- OAuth for social login

---

## Webhooks (Future)

### Claim Approved
```json
{
  "event": "claim.approved",
  "claimId": "65ghi789...",
  "workerId": "65abc123...",
  "payoutAmount": 600
}
```

### Policy Expired
```json
{
  "event": "policy.expired",
  "policyId": "65def456...",
  "workerId": "65abc123..."
}
```

---

## Status Codes

- `200` - Success
- `201` - Created
- `400` - Bad Request
- `404` - Not Found
- `500` - Internal Server Error

---

## Data Validation

### Worker Registration
- `name`: Required, string, 2-100 chars
- `phone`: Required, string, 10 digits
- `email`: Required, valid email
- `city`: Required, enum (Mumbai, Bangalore, etc.)
- `deliveryPlatform`: Required, string
- `workingZone`: Required, enum (North, South, etc.)
- `averageDailyIncome`: Required, number, 100-5000
- `upiId`: Required, string

### Claim Creation
- `workerId`: Required, valid ObjectId
- `disruptionType`: Required, enum (rainfall, flood, pollution, curfew)
- `triggerValue`: Required, number
- `lostHours`: Required, number, 1-24
- `location`: Optional, { latitude, longitude }

---

## Pagination (Future)

```
GET /api/workers?page=1&limit=10
GET /api/claims/all?page=2&limit=20
```

---

## Filtering (Future)

```
GET /api/claims/all?status=approved
GET /api/workers?city=Mumbai
GET /api/policies?status=active
```

---

## Sorting (Future)

```
GET /api/claims/all?sort=-createdAt
GET /api/workers?sort=name
```

---

**Last Updated:** 2024
**API Version:** 1.0.0
