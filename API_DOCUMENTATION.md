# API Documentation - TriageAI

Base URL: `http://localhost:5000/api`

## Authentication

All protected endpoints require JWT token in Authorization header:
```
Authorization: Bearer <your_jwt_token>
```

---

## Auth Endpoints

### Register User
Create a new citizen account.

**Endpoint:** `POST /auth/register`

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** `201 Created`
```json
{
  "message": "Registration successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "60d5ec49f1b2c72b8c8e4f1a",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "citizen"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Missing fields or email already exists
- `500 Internal Server Error` - Server error

---

### Login
Authenticate user and receive JWT token.

**Endpoint:** `POST /auth/login`

**Request Body:**
```json
{
  "email": "john@example.com",
  "password": "password123"
}
```

**Response:** `200 OK`
```json
{
  "message": "Login successful",
  "token": "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9...",
  "user": {
    "id": "60d5ec49f1b2c72b8c8e4f1a",
    "name": "John Doe",
    "email": "john@example.com",
    "role": "citizen"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Missing email or password
- `401 Unauthorized` - Invalid credentials
- `500 Internal Server Error` - Server error

---

## Complaint Endpoints

### Create Complaint
Submit a new complaint (Citizen only).

**Endpoint:** `POST /complaints`

**Headers:**
```
Authorization: Bearer <token>
```

**Request Body:**
```json
{
  "name": "John Doe",
  "email": "john@example.com",
  "department": "Infrastructure",
  "title": "Road Repair Needed",
  "description": "The main road near the city center has multiple large potholes causing traffic issues and vehicle damage.",
  "location": "Main Street, City Center"
}
```

**Response:** `201 Created`
```json
{
  "message": "Complaint submitted successfully",
  "complaint": {
    "_id": "60d5ec49f1b2c72b8c8e4f1b",
    "userId": "60d5ec49f1b2c72b8c8e4f1a",
    "name": "John Doe",
    "email": "john@example.com",
    "department": "Infrastructure",
    "title": "Road Repair Needed",
    "description": "The main road near the city center has multiple large potholes...",
    "location": "Main Street, City Center",
    "category": "Infrastructure",
    "sentiment": "negative",
    "priority": "High",
    "status": "Pending",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-15T10:30:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Missing required fields
- `401 Unauthorized` - Invalid or missing token
- `500 Internal Server Error` - Server error

---

### Get User Complaints
Retrieve all complaints submitted by the logged-in citizen.

**Endpoint:** `GET /complaints/user`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "complaints": [
    {
      "_id": "60d5ec49f1b2c72b8c8e4f1b",
      "userId": "60d5ec49f1b2c72b8c8e4f1a",
      "name": "John Doe",
      "email": "john@example.com",
      "department": "Infrastructure",
      "title": "Road Repair Needed",
      "description": "The main road near the city center...",
      "location": "Main Street, City Center",
      "category": "Infrastructure",
      "sentiment": "negative",
      "priority": "High",
      "status": "In Progress",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-16T14:20:00.000Z"
    }
  ]
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid or missing token
- `500 Internal Server Error` - Server error

---

### Get All Complaints
Retrieve all complaints with filtering and pagination (Admin only).

**Endpoint:** `GET /complaints/all`

**Headers:**
```
Authorization: Bearer <token>
```

**Query Parameters:**
- `department` (optional) - Filter by department
- `status` (optional) - Filter by status
- `priority` (optional) - Filter by priority
- `search` (optional) - Search in title, description, or name
- `page` (optional, default: 1) - Page number
- `limit` (optional, default: 10) - Items per page

**Example Request:**
```
GET /complaints/all?department=Infrastructure&status=Pending&priority=High&search=road&page=1&limit=10
```

**Response:** `200 OK`
```json
{
  "complaints": [
    {
      "_id": "60d5ec49f1b2c72b8c8e4f1b",
      "userId": {
        "_id": "60d5ec49f1b2c72b8c8e4f1a",
        "name": "John Doe",
        "email": "john@example.com"
      },
      "name": "John Doe",
      "email": "john@example.com",
      "department": "Infrastructure",
      "title": "Road Repair Needed",
      "description": "The main road near the city center...",
      "location": "Main Street, City Center",
      "category": "Infrastructure",
      "sentiment": "negative",
      "priority": "High",
      "status": "Pending",
      "createdAt": "2024-01-15T10:30:00.000Z",
      "updatedAt": "2024-01-15T10:30:00.000Z"
    }
  ],
  "pagination": {
    "total": 45,
    "page": 1,
    "pages": 5
  }
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - User is not admin
- `500 Internal Server Error` - Server error

---

### Update Complaint Status
Update the status of a complaint (Admin only).

**Endpoint:** `PATCH /complaints/:id/status`

**Headers:**
```
Authorization: Bearer <token>
```

**URL Parameters:**
- `id` - Complaint ID

**Request Body:**
```json
{
  "status": "In Progress"
}
```

**Valid Status Values:**
- `Pending`
- `In Progress`
- `Resolved`
- `Rejected`

**Response:** `200 OK`
```json
{
  "message": "Status updated successfully",
  "complaint": {
    "_id": "60d5ec49f1b2c72b8c8e4f1b",
    "userId": "60d5ec49f1b2c72b8c8e4f1a",
    "name": "John Doe",
    "email": "john@example.com",
    "department": "Infrastructure",
    "title": "Road Repair Needed",
    "description": "The main road near the city center...",
    "location": "Main Street, City Center",
    "category": "Infrastructure",
    "sentiment": "negative",
    "priority": "High",
    "status": "In Progress",
    "createdAt": "2024-01-15T10:30:00.000Z",
    "updatedAt": "2024-01-16T14:20:00.000Z"
  }
}
```

**Error Responses:**
- `400 Bad Request` - Invalid status value
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - User is not admin
- `404 Not Found` - Complaint not found
- `500 Internal Server Error` - Server error

---

### Get Statistics
Retrieve complaint statistics (Admin only).

**Endpoint:** `GET /complaints/statistics`

**Headers:**
```
Authorization: Bearer <token>
```

**Response:** `200 OK`
```json
{
  "total": 150,
  "highPriority": 45,
  "byDepartment": [
    { "_id": "Infrastructure", "count": 50 },
    { "_id": "Healthcare", "count": 30 },
    { "_id": "Education", "count": 25 },
    { "_id": "Transport", "count": 20 },
    { "_id": "Utilities", "count": 15 },
    { "_id": "General", "count": 10 }
  ],
  "byStatus": [
    { "_id": "Pending", "count": 60 },
    { "_id": "In Progress", "count": 40 },
    { "_id": "Resolved", "count": 45 },
    { "_id": "Rejected", "count": 5 }
  ],
  "byPriority": [
    { "_id": "High", "count": 45 },
    { "_id": "Medium", "count": 70 },
    { "_id": "Low", "count": 35 }
  ]
}
```

**Error Responses:**
- `401 Unauthorized` - Invalid or missing token
- `403 Forbidden` - User is not admin
- `500 Internal Server Error` - Server error

---

## Data Models

### User Model
```javascript
{
  _id: ObjectId,
  name: String,
  email: String (unique),
  password: String (hashed),
  role: String (enum: ['citizen', 'admin']),
  createdAt: Date,
  updatedAt: Date
}
```

### Complaint Model
```javascript
{
  _id: ObjectId,
  userId: ObjectId (ref: User),
  name: String,
  email: String,
  department: String,
  title: String,
  description: String,
  location: String,
  category: String,
  sentiment: String (enum: ['positive', 'negative', 'neutral']),
  priority: String (enum: ['High', 'Medium', 'Low']),
  status: String (enum: ['Pending', 'In Progress', 'Resolved', 'Rejected']),
  createdAt: Date,
  updatedAt: Date
}
```

---

## Error Handling

All endpoints follow consistent error response format:

```json
{
  "message": "Error description"
}
```

### HTTP Status Codes
- `200 OK` - Successful GET/PATCH request
- `201 Created` - Successful POST request
- `400 Bad Request` - Invalid input data
- `401 Unauthorized` - Missing or invalid authentication
- `403 Forbidden` - Insufficient permissions
- `404 Not Found` - Resource not found
- `500 Internal Server Error` - Server error

---

## Rate Limiting

Currently no rate limiting is implemented. For production:
- Implement rate limiting middleware
- Recommended: 100 requests per 15 minutes per IP

---

## Testing with cURL

### Register
```bash
curl -X POST http://localhost:5000/api/auth/register \
  -H "Content-Type: application/json" \
  -d '{"name":"John Doe","email":"john@example.com","password":"password123"}'
```

### Login
```bash
curl -X POST http://localhost:5000/api/auth/login \
  -H "Content-Type: application/json" \
  -d '{"email":"john@example.com","password":"password123"}'
```

### Create Complaint
```bash
curl -X POST http://localhost:5000/api/complaints \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{"name":"John Doe","email":"john@example.com","department":"Infrastructure","title":"Road Repair","description":"Road needs repair urgently","location":"Main Street"}'
```

### Get User Complaints
```bash
curl -X GET http://localhost:5000/api/complaints/user \
  -H "Authorization: Bearer YOUR_TOKEN"
```

---

## Postman Collection

Import this JSON to test all endpoints in Postman:

```json
{
  "info": {
    "name": "TriageAI API",
    "schema": "https://schema.getpostman.com/json/collection/v2.1.0/collection.json"
  },
  "item": [
    {
      "name": "Auth",
      "item": [
        {
          "name": "Register",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/auth/register",
            "body": {
              "mode": "raw",
              "raw": "{\"name\":\"John Doe\",\"email\":\"john@example.com\",\"password\":\"password123\"}"
            }
          }
        },
        {
          "name": "Login",
          "request": {
            "method": "POST",
            "url": "{{baseUrl}}/auth/login",
            "body": {
              "mode": "raw",
              "raw": "{\"email\":\"john@example.com\",\"password\":\"password123\"}"
            }
          }
        }
      ]
    }
  ],
  "variable": [
    {
      "key": "baseUrl",
      "value": "http://localhost:5000/api"
    }
  ]
}
```

---

**For more information, see README.md**
