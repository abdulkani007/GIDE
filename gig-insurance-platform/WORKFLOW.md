# Complete Workflow - AI-Powered Parametric Insurance Platform

## System Overview

```
┌─────────────┐      ┌─────────────┐      ┌─────────────┐
│   Worker    │ ───> │   Platform  │ ───> │    Admin    │
│  (End User) │      │   (System)  │      │ (Operator)  │
└─────────────┘      └─────────────┘      └─────────────┘
```

---

## Workflow 1: Worker Registration & Onboarding

### Step 1: Worker Registration
**Actor:** Gig Worker  
**Entry Point:** http://localhost:3000

```
1. Worker opens registration page
2. Fills in personal details:
   - Name, Phone, Email
   - City (Mumbai, Bangalore, Delhi, etc.)
   - Delivery Platform (Swiggy, Zomato)
   - Working Zone (North, South, East, West, Central)
   - Average Daily Income (₹)
   - UPI ID for payouts

3. Clicks "Register Now"
```

### Step 2: AI Risk Assessment
**System Process:** Automatic

```
Frontend → Backend → AI Service
                ↓
         Risk Calculation
                ↓
    City Risk (0-100) + Zone Risk (0-100) + Income Factor
                ↓
         ML Model Prediction
                ↓
    Risk Score Generated (0-100)
                ↓
         Stored in Database
```

**Risk Factors:**
- **High Risk Cities:** Mumbai (75), Kolkata (70), Delhi (60)
- **Medium Risk Cities:** Chennai (55), Hyderabad (50)
- **Low Risk Cities:** Bangalore (45), Pune (40)

### Step 3: Profile Created
**Output:**
- Worker ID generated
- Risk score calculated
- Profile saved to MongoDB
- Redirected to Dashboard

**Example:**
```
Worker: Rajesh Kumar
City: Mumbai
Zone: West
Daily Income: ₹800
Risk Score: 65.5
```

---

## Workflow 2: Policy Activation

### Step 1: View Dashboard
**Actor:** Worker  
**Location:** http://localhost:3000/dashboard

```
Dashboard displays:
├── Profile Information
│   ├── Name, City, Platform
│   ├── Working Zone
│   ├── Daily Income
│   └── Risk Score
│
└── Policy Status
    └── "No active policy" (if first time)
```

### Step 2: Activate Weekly Policy
**Action:** Click "Activate Weekly Coverage"

```
System Process:
1. Check for existing active policy
2. If none exists:
   ├── Fetch updated risk score from AI
   ├── Calculate weekly premium
   │   └── Base Premium (₹30) × Risk Multiplier
   ├── Calculate coverage limit
   │   └── Daily Income × 7 days
   ├── Set policy dates
   │   ├── Start: Today
   │   └── End: Today + 7 days
   └── Create policy record
```

### Step 3: Policy Activated
**Output:**
```
Policy Details:
├── Weekly Premium: ₹35 (varies by risk)
├── Coverage Limit: ₹5,600 (₹800 × 7)
├── Start Date: 2024-01-15
├── End Date: 2024-01-22
└── Status: ACTIVE
```

**Premium Calculation Example:**
```
Risk Score: 65.5
Base Premium: ₹30
Risk Multiplier: 1.655
Final Premium: ₹30 × 1.655 = ₹50 (rounded)
```

---

## Workflow 3: Parametric Trigger & Auto-Claim

### Step 1: Automated Monitoring
**System Process:** Runs every hour (Cron Job)

```
Cron Job Triggers:
├── Fetch all cities with active policies
├── For each city:
│   ├── Call OpenWeather API
│   │   ├── Get rainfall data
│   │   └── Get AQI (pollution) data
│   │
│   ├── Check thresholds:
│   │   ├── Rainfall > 70mm?
│   │   ├── AQI > 300?
│   │   └── Flood alert?
│   │
│   └── If threshold exceeded:
│       └── Trigger claim generation
```

### Step 2: Disruption Detected
**Example Scenario:**

```
Date: 2024-01-17
City: Mumbai
Event: Heavy Rainfall
Value: 85mm (Threshold: 70mm)
Status: TRIGGERED
```

### Step 3: Auto-Generate Claims
**System Process:**

```
For each worker in Mumbai with active policy:
1. Calculate lost hours:
   ├── Rainfall 70-100mm → 4 hours
   ├── Rainfall > 100mm → 8 hours
   ├── AQI 300-400 → 4 hours
   └── AQI > 400 → 6 hours

2. Calculate payout:
   ├── Hourly Income = Daily Income ÷ 8
   ├── Payout = Hourly Income × Lost Hours
   └── Cap at Coverage Limit

3. Run fraud detection:
   └── Calculate fraud score (0-100)

4. Auto-approve if fraud score < 30
```

### Step 4: Claim Created
**Output:**

```
Claim Details:
├── Worker: Rajesh Kumar
├── Disruption: Rainfall (85mm)
├── Lost Hours: 6 hours
├── Hourly Income: ₹100 (₹800 ÷ 8)
├── Payout Amount: ₹600
├── Fraud Score: 15 (Low Risk)
└── Status: APPROVED
```

---

## Workflow 4: Fraud Detection

### Process Flow

```
Claim Submitted
    ↓
Fraud Detection Engine
    ↓
┌─────────────────────────────────┐
│  Check 1: Duplicate Claims      │ → Same day claim? +40 points
├─────────────────────────────────┤
│  Check 2: Claim Frequency       │ → >2 claims/week? +30 points
├─────────────────────────────────┤
│  Check 3: GPS Validation        │ → No GPS data? +20 points
├─────────────────────────────────┤
│  Check 4: City Match            │ → City mismatch? +30 points
├─────────────────────────────────┤
│  Check 5: Anomaly Detection     │ → >10 lost hours? +15 points
└─────────────────────────────────┘
    ↓
Calculate Total Fraud Score
    ↓
┌─────────────────────────────────┐
│  Score 0-30:   AUTO-APPROVE     │
│  Score 31-70:  PENDING REVIEW   │
│  Score 71-100: AUTO-REJECT      │
└─────────────────────────────────┘
```

### Example Scenarios

**Scenario 1: Legitimate Claim**
```
Worker: Rajesh Kumar
Checks:
├── Duplicate: No (0 points)
├── Frequency: 1 claim this week (0 points)
├── GPS: Valid location (0 points)
├── City Match: Yes (0 points)
└── Lost Hours: 6 hours (0 points)

Fraud Score: 0
Status: AUTO-APPROVED
```

**Scenario 2: Suspicious Claim**
```
Worker: Suspicious User
Checks:
├── Duplicate: Yes, 2nd claim today (+40 points)
├── Frequency: 3 claims this week (+30 points)
├── GPS: Missing data (+20 points)
├── City Match: No (+30 points)
└── Lost Hours: 12 hours (+15 points)

Fraud Score: 135 → Capped at 100
Status: AUTO-REJECTED
```

---

## Workflow 5: Claims Management (Worker View)

### Step 1: View Claims
**Location:** Dashboard → Claims History

```
Claims Table:
┌──────────────┬──────────────┬────────────┬─────────┬──────────┐
│ Date         │ Type         │ Lost Hours │ Payout  │ Status   │
├──────────────┼──────────────┼────────────┼─────────┼──────────┤
│ 2024-01-17   │ Rainfall     │ 6h         │ ₹600    │ APPROVED │
│ 2024-01-15   │ Pollution    │ 4h         │ ₹400    │ PAID     │
│ 2024-01-12   │ Rainfall     │ 8h         │ ₹800    │ PAID     │
└──────────────┴──────────────┴────────────┴─────────┴──────────┘
```

### Step 2: Claim Status Flow

```
PENDING → APPROVED → PAID
   ↓
REJECTED (if fraud score > 70)
```

---

## Workflow 6: Admin Operations

### Step 1: Admin Dashboard
**Location:** http://localhost:3000/admin

```
Dashboard Overview:
┌─────────────────────────────────────────┐
│  Statistics Cards                       │
├─────────────────────────────────────────┤
│  Total Workers:        125              │
│  Active Policies:      89               │
│  Premiums Collected:   ₹3,150           │
│  Claims Paid:          ₹12,400          │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Fraud Alerts:         3                │
└─────────────────────────────────────────┘

┌─────────────────────────────────────────┐
│  Recent Disruptions                     │
├─────────────────────────────────────────┤
│  Mumbai    - Rainfall:    85mm          │
│  Delhi     - Pollution:   350 AQI       │
│  Bangalore - Rainfall:    45mm          │
└─────────────────────────────────────────┘
```

### Step 2: Process Payouts
**Action:** Review and approve claims

```
Claims Management:
1. View all claims with fraud scores
2. Filter by status (Pending/Approved/Rejected)
3. For APPROVED claims:
   └── Click "Process Payout"
       ├── Simulate UPI transfer
       ├── Update claim status to PAID
       └── Record payout timestamp
```

### Step 3: Monitor Fraud
**Process:**

```
Fraud Monitoring:
├── View claims with fraud score > 70
├── Review suspicious patterns
├── Manual investigation if needed
└── Take action (approve/reject)
```

---

## Workflow 7: Complete User Journey

### Timeline Example

```
Day 1 (Monday):
├── 10:00 AM - Worker registers
├── 10:01 AM - AI calculates risk score (65.5)
├── 10:02 AM - Worker activates policy (₹35/week)
└── Policy active until next Monday

Day 3 (Wednesday):
├── 02:00 PM - Heavy rainfall in Mumbai (85mm)
├── 03:00 PM - Cron job detects disruption
├── 03:01 PM - Auto-generates claim for all Mumbai workers
├── 03:02 PM - Fraud detection runs (Score: 15)
└── 03:03 PM - Claim auto-approved (₹600 payout)

Day 4 (Thursday):
├── 09:00 AM - Admin reviews claims
├── 09:15 AM - Admin processes payout
├── 09:16 AM - UPI transfer simulated
└── 09:17 AM - Worker receives notification (future)

Day 8 (Next Monday):
└── Policy expires - Worker can renew
```

---

## Workflow 8: Data Flow Architecture

### Registration Flow
```
User Input → Frontend Validation → Backend API
                                        ↓
                                   AI Service
                                        ↓
                                  Risk Calculation
                                        ↓
                                    MongoDB
                                        ↓
                                Response to Frontend
```

### Policy Activation Flow
```
User Click → Frontend → Backend
                           ↓
                    Check Existing Policy
                           ↓
                    AI Risk Update
                           ↓
                    Calculate Premium
                           ↓
                    Create Policy Record
                           ↓
                    Save to MongoDB
                           ↓
                    Return Policy Details
```

### Parametric Trigger Flow
```
Cron Job (Hourly)
    ↓
Fetch Active Cities
    ↓
Call OpenWeather API
    ↓
Check Thresholds
    ↓
Create Disruption Record
    ↓
Find Workers in City
    ↓
For Each Worker:
    ├── Calculate Lost Hours
    ├── Calculate Payout
    ├── Run Fraud Detection
    ├── Create Claim
    └── Auto-Approve if Safe
```

---

## Workflow 9: API Integration Flow

### External API Calls

```
Backend Service
    ↓
┌───────────────────────────────────┐
│  OpenWeather API                  │
├───────────────────────────────────┤
│  Endpoint: /weather               │
│  Data: Rainfall (mm)              │
│  Frequency: Every hour            │
└───────────────────────────────────┘
    ↓
┌───────────────────────────────────┐
│  OpenWeather API                  │
├───────────────────────────────────┤
│  Endpoint: /air_pollution         │
│  Data: AQI (0-500)                │
│  Frequency: Every hour            │
└───────────────────────────────────┘
    ↓
Process Data → Check Thresholds → Trigger Claims
```

---

## Workflow 10: Database Operations

### Collections & Operations

```
Workers Collection:
├── CREATE: On registration
├── READ: On dashboard load
└── UPDATE: Profile changes (future)

Policies Collection:
├── CREATE: On policy activation
├── READ: Check active policy
└── UPDATE: Status changes (expired)

Claims Collection:
├── CREATE: Auto-generated or manual
├── READ: Dashboard & admin views
└── UPDATE: Status changes (approved → paid)

Disruptions Collection:
├── CREATE: When threshold exceeded
└── READ: Admin dashboard statistics
```

---

## Key Workflows Summary

| Workflow | Actor | Trigger | Duration | Automation |
|----------|-------|---------|----------|------------|
| Registration | Worker | Manual | 2 min | AI Risk Calc |
| Policy Activation | Worker | Manual | 30 sec | Premium Calc |
| Parametric Trigger | System | Hourly Cron | 5 min | Fully Auto |
| Fraud Detection | System | On Claim | Instant | Fully Auto |
| Claim Approval | System/Admin | Auto/Manual | Instant | Conditional |
| Payout Processing | Admin | Manual | 1 min | UPI Simulation |

---

## Testing Workflows

### Test Scenario 1: Happy Path
```
1. Register worker → Success
2. Activate policy → Premium calculated
3. Simulate disruption → Claim auto-generated
4. Check fraud score → Low (approved)
5. Process payout → Status: PAID
```

### Test Scenario 2: Fraud Detection
```
1. Register worker → Success
2. Activate policy → Premium calculated
3. Create duplicate claim → Fraud score high
4. System auto-rejects → Status: REJECTED
```

### Test Scenario 3: Policy Expiry
```
1. Activate policy → Valid for 7 days
2. Wait 8 days → Policy expires
3. Try to claim → Error: No active policy
4. Renew policy → New 7-day coverage
```

---

## Workflow Best Practices

1. **Always check active policy** before claim generation
2. **Run fraud detection** on every claim
3. **Cap payouts** at coverage limit
4. **Log all transactions** for audit trail
5. **Monitor API rate limits** (OpenWeather: 60/min)
6. **Handle errors gracefully** with fallback values
7. **Validate GPS coordinates** when available
8. **Auto-expire policies** after 7 days

---

**Last Updated:** 2024  
**Version:** 1.0.0  
**Status:** Production-Ready Prototype
