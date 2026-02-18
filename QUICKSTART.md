# Quick Start Guide - TriageAI

## Prerequisites Check
- [ ] Node.js installed (v14+)
- [ ] MongoDB installed and running
- [ ] HuggingFace API key obtained

## Step-by-Step Setup

### 1. Backend Setup (5 minutes)

```bash
# Navigate to server directory
cd d:\Triageai\server

# Dependencies already installed ✓

# Configure environment variables
# Edit .env file and add:
# - Your MongoDB URI (default: mongodb://localhost:27017/triageai)
# - Your HuggingFace API key
# - JWT secret (change default for production)

# Create admin user
npm run seed-admin

# Start backend server
npm start
```

Backend should now be running on http://localhost:5000

### 2. Frontend Setup (3 minutes)

```bash
# Open new terminal
# Navigate to client directory
cd d:\Triageai\client

# Dependencies already installed ✓

# Start frontend development server
npm run dev
```

Frontend should now be running on http://localhost:5173

### 3. Access the Application

1. **Home Page**: http://localhost:5173
2. **Admin Login**: 
   - Email: admin@gov.in
   - Password: admin123
3. **Citizen**: Register a new account

## Default Admin Credentials

```
Email: admin@gov.in
Password: admin123
```

**⚠️ IMPORTANT: Change admin password after first login in production!**

## Testing the Application

### As Citizen:
1. Register new account
2. Login with credentials
3. Submit a complaint
4. View complaint history
5. Check AI classification and priority

### As Admin:
1. Login with admin credentials
2. View dashboard statistics
3. Filter and search complaints
4. Update complaint status
5. Monitor high-priority complaints

## Troubleshooting

### MongoDB Not Running
```bash
# Windows - Start MongoDB service
net start MongoDB

# Or start manually
mongod
```

### Port Already in Use
```bash
# Kill process on port 5000
netstat -ano | findstr :5000
taskkill /PID <PID> /F
```

### HuggingFace API Issues
- Verify API key is correct in .env
- Check internet connection
- API may have rate limits (free tier)

## Project Structure Overview

```
d:\Triageai\
├── server\          # Backend (Port 5000)
│   ├── config\      # Database configuration
│   ├── controllers\ # Business logic
│   ├── models\      # Database schemas
│   ├── routes\      # API endpoints
│   ├── middleware\  # Auth & validation
│   ├── utils\       # AI & priority logic
│   └── server.js    # Entry point
│
├── client\          # Frontend (Port 5173)
│   └── src\
│       ├── components\  # Reusable UI
│       ├── pages\       # Route pages
│       ├── context\     # State management
│       ├── services\    # API calls
│       └── utils\       # Helpers
│
└── README.md        # Full documentation
```

## API Endpoints Quick Reference

### Authentication
- POST /api/auth/register - Register user
- POST /api/auth/login - Login user

### Complaints
- POST /api/complaints - Create complaint (Citizen)
- GET /api/complaints/user - Get user complaints (Citizen)
- GET /api/complaints/all - Get all complaints (Admin)
- PATCH /api/complaints/:id/status - Update status (Admin)
- GET /api/complaints/statistics - Get stats (Admin)

## Next Steps

1. ✅ Backend running
2. ✅ Frontend running
3. ✅ Admin user created
4. 🎯 Test citizen registration
5. 🎯 Submit test complaint
6. 🎯 Login as admin and manage complaints

## Production Checklist

Before deploying to production:

- [ ] Change JWT_SECRET in .env
- [ ] Change admin password
- [ ] Use MongoDB Atlas (cloud)
- [ ] Enable HTTPS
- [ ] Set NODE_ENV=production
- [ ] Build frontend: `npm run build`
- [ ] Configure proper CORS origins
- [ ] Set up logging and monitoring
- [ ] Enable rate limiting
- [ ] Review security headers

## Support

For detailed documentation, see README.md

---

**You're all set! Start using TriageAI Government Grievance Portal** 🚀
