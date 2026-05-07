# Step 1: Centralized Error Handling — Testing Guide

## What Was Implemented

### Backend
✅ `utils/ApiError.js` — Custom error class with static factory methods
✅ `utils/logger.js` — Winston structured logger (console + rotating files)
✅ `middleware/errorHandler.js` — Centralized error handler (catches all errors)
✅ `middleware/validate.js` — express-validator wrapper
✅ `api/v1/auth/auth.validator.js` — Validation rules for register/login
✅ `api/v1/complaints/complaint.validator.js` — Validation rules for complaints
✅ `api/v1/auth/auth.routes.js` — Versioned auth routes with validators
✅ `api/v1/complaints/complaint.routes.js` — Versioned complaint routes with validators
✅ `controllers/authController.js` — Refactored to use ApiError + next(err)
✅ `controllers/complaintController.js` — Refactored to use ApiError + next(err)
✅ `server.js` — Wired errorHandler as last middleware, added request logging

### Frontend
✅ `services/api.js` — Updated to use /api/v1/, handles new response shape
✅ All pages updated to read from `response.data.data || response.data`

---

## How to Test

### 1. Start Backend
```bash
cd d:\Triageai\server
npm start
```

**Expected output:**
```
[timestamp] [info]: TriageAI server running on port 5000 [development]
[timestamp] [info]: Auto-escalation cron job started
PostgreSQL Connected Successfully
Database schema synced
```

### 2. Test Validation Errors

**Register with invalid email:**
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Test\",\"email\":\"notanemail\",\"password\":\"123456\"}"
```

**Expected response:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "email", "message": "Invalid email address" }
  ]
}
```

**Register with short password:**
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Test\",\"email\":\"test@test.com\",\"password\":\"123\"}"
```

**Expected:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "password", "message": "Password must be at least 6 characters" }
  ]
}
```

### 3. Test Duplicate Email (Conflict Error)

Register once, then try again with same email:
```bash
curl -X POST http://localhost:5000/api/v1/auth/register \
  -H "Content-Type: application/json" \
  -d "{\"name\":\"Test\",\"email\":\"test@test.com\",\"password\":\"123456\"}"
```

**Expected:**
```json
{
  "success": false,
  "message": "Email already registered"
}
```

### 4. Test Invalid Login (Unauthorized Error)
```bash
curl -X POST http://localhost:5000/api/v1/auth/login \
  -H "Content-Type: application/json" \
  -d "{\"email\":\"wrong@test.com\",\"password\":\"wrong\"}"
```

**Expected:**
```json
{
  "success": false,
  "message": "Invalid credentials"
}
```

### 5. Test Complaint Validation

**Missing required fields:**
```bash
curl -X POST http://localhost:5000/api/v1/complaints \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d "{\"title\":\"Test\"}"
```

**Expected:**
```json
{
  "success": false,
  "message": "Validation failed",
  "errors": [
    { "field": "name", "message": "Name is required" },
    { "field": "email", "message": "Valid email is required" },
    { "field": "department", "message": "Department is required" },
    { "field": "description", "message": "Description is required" },
    { "field": "location", "message": "Location is required" }
  ]
}
```

### 6. Check Logs

**Console logs:**
Every request is logged:
```
[timestamp] [info]: POST /api/v1/auth/register 400 — 45ms { ip: '::1' }
```

**File logs:**
Check `server/logs/combined.log` and `server/logs/error.log`

### 7. Test Frontend

**Start frontend:**
```bash
cd d:\Triageai\client
npm run dev
```

**Test flow:**
1. Open http://localhost:5173
2. Clear localStorage (F12 → Application → Local Storage → Clear All)
3. Try to register with invalid email → should see validation error
4. Register with valid data → should succeed
5. Login → should work
6. Dashboard should load without errors

---

## What Changed in API Responses

### Old Shape
```json
{
  "message": "Login successful",
  "token": "...",
  "user": {...}
}
```

### New Shape
```json
{
  "success": true,
  "message": "Login successful",
  "data": {
    "token": "...",
    "user": {...}
  }
}
```

**Frontend handles both** — uses `response.data.data || response.data` fallback.

---

## Benefits

✅ **Consistent error responses** — all errors have same shape
✅ **Validation errors are detailed** — field-level error messages
✅ **Structured logging** — every request logged with timing + user context
✅ **No more try/catch duplication** — controllers just call `next(err)`
✅ **Production-ready** — errors don't leak stack traces in production
✅ **API versioning** — /api/v1/ allows future breaking changes
✅ **Type-safe errors** — ApiError.badRequest(), ApiError.unauthorized(), etc.

---

## Next Steps

Step 2: Controller → Service → Repository refactor
- Extract business logic from controllers into services
- Extract DB queries from services into repositories
- Add Redis caching layer
