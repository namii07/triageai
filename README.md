# TriageAI Enterprise - Smart Grievance & Triage Management System

## 🚀 Enterprise-Level Government Grievance Portal

A production-ready, scalable MERN stack application with AI-powered classification, real-time updates, SLA monitoring, auto-escalation, and multi-role admin hierarchy.

---

## ✨ ENTERPRISE FEATURES

### 🔐 Multi-Role Admin Hierarchy
- **Citizen** - Submit and track complaints
- **Department Admin** - Manage department-specific complaints
- **Super Admin** - Full system access and oversight

### ⏱️ SLA Monitoring System
- Automatic deadline calculation based on priority
- Real-time countdown timers
- Color-coded status indicators (Normal, Warning, Critical, Breached)
- SLA breach tracking and alerts

### 🔄 Auto-Escalation System
- Cron job runs every 30 minutes
- Automatic escalation on SLA breach
- Multi-level escalation (Level 1, Level 2)
- Email notifications to super admins
- Real-time socket alerts

### 📧 Email Notification System
- Professional HTML email templates
- Notifications for:
  - Complaint creation
  - Status updates
  - Escalations
- Government-style formatting

### 🔴 Real-Time Updates (Socket.io)
- Live complaint notifications
- Real-time status changes
- Escalation alerts
- Dashboard auto-refresh
- Secure JWT authentication

### 📂 File Upload (Cloudinary)
- Multiple file attachments (up to 5)
- Supported formats: JPEG, PNG, PDF
- 5MB file size limit
- Secure cloud storage

### 📊 Advanced Admin Dashboard
- 6 key statistics cards
- Recent urgent complaints panel
- SLA breach monitoring
- Real-time updates
- Quick action buttons

### 🔍 Advanced Filtering & Search
- Filter by department, status, priority, SLA breach
- Full-text search
- Sort by latest, oldest, priority
- Pagination support
- Highlight overdue complaints

### 🤖 AI Integration
- Automatic classification (Facebook BART-Large-MNLI)
- Sentiment analysis (DistilBERT-SST-2)
- Intelligent priority calculation
- Urgent keyword detection

### 🔒 Security Features
- Helmet.js security headers
- Rate limiting (100 req/15min)
- Auth rate limiting (5 attempts/15min)
- JWT authentication
- Role-based access control
- CORS configuration

---

## 🛠️ TECH STACK

### Backend
- Node.js + Express
- MongoDB + Mongoose
- Socket.io (Real-time)
- Nodemailer (Email)
- Cloudinary (File storage)
- Node-cron (Scheduled jobs)
- Helmet (Security)
- Express-rate-limit (Rate limiting)

### Frontend
- React 18 + Vite
- Socket.io-client
- React Router DOM
- Axios
- Chart.js (Ready for analytics)
- Context API

---

## 📦 INSTALLATION

### Prerequisites
- Node.js v14+
- MongoDB
- HuggingFace API key
- Cloudinary account (optional)
- SMTP credentials (optional)

### 1. Backend Setup
```bash
cd server
npm install
```

### 2. Configure Environment
Create `server/.env`:
```env
PORT=5000
MONGODB_URI=mongodb://localhost:27017/triageai
JWT_SECRET=your_strong_secret_key
HUGGINGFACE_API_KEY=your_huggingface_key
NODE_ENV=development
CLIENT_URL=http://localhost:5173

# SMTP Configuration (Optional)
SMTP_HOST=smtp.gmail.com
SMTP_PORT=587
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_app_password
SMTP_FROM=noreply@triageai.gov.in

# Cloudinary Configuration (Optional)
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

### 3. Frontend Setup
```bash
cd client
npm install
```

### 4. Create Admin Users
```bash
cd server
npm run seed-admin
```

**Created Accounts:**
- Super Admin: `admin@gov.in` / `admin123`
- Dept Admin: `infra@gov.in` / `infra123`

---

## 🚀 RUNNING THE APPLICATION

### Start Backend
```bash
cd server
npm start
```
**Active Features:**
- API Server on port 5000
- Socket.io real-time server
- Auto-escalation cron job (every 30 min)
- Email notifications
- File upload support

### Start Frontend
```bash
cd client
npm run dev
```
**Runs on:** http://localhost:5173

---

## 📁 PROJECT STRUCTURE

```
triageai/
├── client/
│   ├── src/
│   │   ├── layouts/
│   │   │   ├── AdminLayout.jsx          # Fixed sidebar layout
│   │   │   └── AdminLayout.css
│   │   ├── pages/
│   │   │   ├── admin/
│   │   │   │   ├── AdminDashboard.jsx   # Enhanced dashboard
│   │   │   │   ├── AdminComplaints.jsx  # Advanced filtering
│   │   │   │   └── *.css
│   │   │   ├── Home.jsx
│   │   │   ├── Login.jsx
│   │   │   ├── Register.jsx
│   │   │   └── CitizenDashboard.jsx
│   │   ├── components/
│   │   ├── context/
│   │   ├── services/
│   │   │   ├── api.js
│   │   │   └── socket.js                # Socket.io client
│   │   └── utils/
│   └── package.json
│
└── server/
    ├── config/
    ├── controllers/
    │   ├── authController.js
    │   └── complaintController.js       # Enhanced with SLA
    ├── models/
    │   ├── User.js                      # Multi-role support
    │   └── Complaint.js                 # SLA & timeline
    ├── routes/
    ├── middleware/
    │   ├── auth.js
    │   ├── roleMiddleware.js            # Role-based access
    │   └── rateLimiter.js               # Rate limiting
    ├── services/
    │   ├── slaService.js                # SLA calculations
    │   ├── emailService.js              # Email templates
    │   └── cloudinaryService.js         # File uploads
    ├── cron/
    │   └── autoEscalation.js            # Auto-escalation job
    ├── utils/
    ├── server.js                        # Socket.io + Helmet
    └── package.json
```

---

## 🎯 KEY FEATURES BREAKDOWN

### SLA Rules
- **High Priority:** 24 hours
- **Medium Priority:** 72 hours
- **Low Priority:** 120 hours (5 days)

### Escalation Levels
- **Level 0:** Normal
- **Level 1:** Department Admin notified
- **Level 2:** Super Admin notified

### Priority Calculation
```
IF (urgent keywords detected) → High Priority
ELSE IF (negative sentiment) → High Priority
ELSE IF (neutral sentiment) → Medium Priority
ELSE → Low Priority
```

### Urgent Keywords
emergency, urgent, critical, accident, death, flood, fire, corruption, bribery, assault, violence, danger, immediate, crisis, severe, life-threatening, disaster

---

## 🔐 USER ROLES & PERMISSIONS

### Citizen
- Submit complaints with attachments
- View own complaints
- Track status updates
- Receive email notifications

### Department Admin
- View department-specific complaints
- Update complaint status
- Add admin notes
- View department statistics
- Receive escalation alerts

### Super Admin
- View all complaints across departments
- Full system access
- Manage escalations
- View comprehensive analytics
- Receive all escalation alerts

---

## 📊 API ENDPOINTS

### Authentication
- `POST /api/auth/register` - Register user
- `POST /api/auth/login` - Login user

### Complaints
- `POST /api/complaints` - Create complaint (with file upload)
- `GET /api/complaints/user` - Get user complaints
- `GET /api/complaints/all` - Get all complaints (Admin)
- `GET /api/complaints/:id` - Get complaint details (Admin)
- `PATCH /api/complaints/:id/status` - Update status (Admin)
- `GET /api/complaints/statistics` - Get statistics (Admin)

### Socket.io Events
- `complaint:new` - New complaint created
- `complaint:updated` - Status changed
- `complaint:escalated` - Complaint escalated

---

## 🎨 DESIGN SPECIFICATIONS

### Color Palette
- Primary: #000000 (Black)
- Background: #FFFFFF (White)
- Borders: #E0E0E0 (Light Gray)
- High Priority: #D32F2F (Red)
- Medium Priority: #F57C00 (Orange)
- Low Priority: #388E3C (Green)

### Design Principles
- Government portal aesthetic
- Professional black & white theme
- Sharp edges (no rounded corners)
- Fixed sidebar navigation
- Card-based layouts
- Clean typography

---

## 🔧 CONFIGURATION

### Email Setup (Gmail)
1. Enable 2-factor authentication
2. Generate app password
3. Add to `.env`:
```env
SMTP_USER=your_email@gmail.com
SMTP_PASS=your_16_char_app_password
```

### Cloudinary Setup
1. Create account at cloudinary.com
2. Get credentials from dashboard
3. Add to `.env`:
```env
CLOUDINARY_CLOUD_NAME=your_cloud_name
CLOUDINARY_API_KEY=your_api_key
CLOUDINARY_API_SECRET=your_api_secret
```

---

## 🧪 TESTING

### Test Accounts
- **Super Admin:** admin@gov.in / admin123
- **Dept Admin:** infra@gov.in / infra123
- **Citizen:** Register new account

### Test Workflow
1. Register as citizen
2. Submit complaint with "urgent" keyword
3. Login as admin
4. View real-time notification
5. Check SLA countdown
6. Update status
7. Verify email notification

---

## 📈 PERFORMANCE OPTIMIZATIONS

- Database indexing on frequently queried fields
- Pagination for large datasets
- Socket.io reconnection logic
- Rate limiting to prevent abuse
- Efficient MongoDB aggregations
- Debounced search inputs
- Lazy loading ready

---

## 🚀 DEPLOYMENT

### Production Checklist
- [ ] Change JWT_SECRET
- [ ] Use MongoDB Atlas
- [ ] Configure SMTP
- [ ] Setup Cloudinary
- [ ] Enable HTTPS
- [ ] Set NODE_ENV=production
- [ ] Configure CORS origins
- [ ] Setup monitoring
- [ ] Enable logging
- [ ] Database backups

---

## 📚 DOCUMENTATION

- `README.md` - This file
- `ENTERPRISE_FEATURES.md` - Detailed feature documentation
- `API_DOCUMENTATION.md` - API reference
- `DEPLOYMENT.md` - Deployment guide

---

## 🏆 RESUME HIGHLIGHTS

✅ Real-time architecture with Socket.io
✅ Background job scheduling with node-cron
✅ Email notification system with Nodemailer
✅ Cloud file storage with Cloudinary
✅ SLA monitoring and auto-escalation
✅ Multi-role hierarchy and RBAC
✅ Security hardening (Helmet, rate limiting)
✅ AI-powered classification and sentiment analysis
✅ Professional government portal UI/UX
✅ Scalable and modular architecture

---

## 🐛 TROUBLESHOOTING

### Socket.io not connecting
- Verify CLIENT_URL in backend .env
- Check CORS configuration
- Ensure JWT token is valid

### Emails not sending
- Verify SMTP credentials
- Check Gmail app password
- Enable less secure apps (if needed)

### File upload failing
- Verify Cloudinary credentials
- Check file size (max 5MB)
- Ensure file type is allowed

### Cron job not running
- Check server logs
- Verify MongoDB connection
- Ensure server is running continuously

---

## 📞 SUPPORT

For issues or questions:
1. Check documentation files
2. Review error logs
3. Verify environment configuration
4. Test with provided accounts

---

**Built for enterprise-level civic administration**
**Production-ready • Scalable • Secure • Professional**

🚀 **TriageAI Enterprise Edition v2.0**

Offcampus code : S2XM6U
