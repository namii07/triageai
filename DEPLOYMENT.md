# Deployment Guide - TriageAI

This guide covers deploying TriageAI to production environments.

## Pre-Deployment Checklist

### Security
- [ ] Change JWT_SECRET to a strong random string
- [ ] Change default admin password
- [ ] Enable HTTPS/SSL
- [ ] Configure CORS for specific origins only
- [ ] Add rate limiting middleware
- [ ] Enable helmet.js for security headers
- [ ] Review and sanitize all user inputs
- [ ] Set up environment variables securely

### Database
- [ ] Use MongoDB Atlas or managed MongoDB service
- [ ] Enable database authentication
- [ ] Set up database backups
- [ ] Configure connection pooling
- [ ] Add database indexes for performance

### Application
- [ ] Set NODE_ENV=production
- [ ] Build frontend for production
- [ ] Enable logging (Winston, Morgan)
- [ ] Set up error tracking (Sentry)
- [ ] Configure monitoring (PM2, New Relic)
- [ ] Optimize images and assets
- [ ] Enable compression middleware

---

## Backend Deployment

### Option 1: Heroku

1. **Install Heroku CLI**
```bash
npm install -g heroku
```

2. **Login to Heroku**
```bash
heroku login
```

3. **Create Heroku App**
```bash
cd server
heroku create triageai-backend
```

4. **Set Environment Variables**
```bash
heroku config:set NODE_ENV=production
heroku config:set JWT_SECRET=your_production_secret
heroku config:set MONGODB_URI=your_mongodb_atlas_uri
heroku config:set HUGGINGFACE_API_KEY=your_api_key
```

5. **Deploy**
```bash
git init
git add .
git commit -m "Initial commit"
git push heroku main
```

6. **Seed Admin User**
```bash
heroku run npm run seed-admin
```

### Option 2: AWS EC2

1. **Launch EC2 Instance**
   - Ubuntu Server 22.04 LTS
   - t2.micro or larger
   - Configure security group (ports 22, 80, 443, 5000)

2. **Connect to Instance**
```bash
ssh -i your-key.pem ubuntu@your-ec2-ip
```

3. **Install Dependencies**
```bash
# Update system
sudo apt update && sudo apt upgrade -y

# Install Node.js
curl -fsSL https://deb.nodesource.com/setup_18.x | sudo -E bash -
sudo apt install -y nodejs

# Install PM2
sudo npm install -g pm2

# Install Nginx
sudo apt install -y nginx
```

4. **Clone and Setup Application**
```bash
cd /var/www
sudo git clone your-repo-url triageai
cd triageai/server
sudo npm install
```

5. **Configure Environment**
```bash
sudo nano .env
# Add production environment variables
```

6. **Start with PM2**
```bash
pm2 start server.js --name triageai-backend
pm2 startup
pm2 save
```

7. **Configure Nginx**
```bash
sudo nano /etc/nginx/sites-available/triageai
```

Add configuration:
```nginx
server {
    listen 80;
    server_name your-domain.com;

    location /api {
        proxy_pass http://localhost:5000;
        proxy_http_version 1.1;
        proxy_set_header Upgrade $http_upgrade;
        proxy_set_header Connection 'upgrade';
        proxy_set_header Host $host;
        proxy_cache_bypass $http_upgrade;
    }
}
```

Enable site:
```bash
sudo ln -s /etc/nginx/sites-available/triageai /etc/nginx/sites-enabled/
sudo nginx -t
sudo systemctl restart nginx
```

8. **Enable SSL with Let's Encrypt**
```bash
sudo apt install certbot python3-certbot-nginx
sudo certbot --nginx -d your-domain.com
```

### Option 3: DigitalOcean App Platform

1. **Create Account** at digitalocean.com
2. **Create New App** → Import from GitHub
3. **Configure Build Settings**
   - Build Command: `npm install`
   - Run Command: `npm start`
4. **Add Environment Variables** in App Settings
5. **Deploy**

---

## Frontend Deployment

### Option 1: Vercel (Recommended)

1. **Install Vercel CLI**
```bash
npm install -g vercel
```

2. **Build Production**
```bash
cd client
npm run build
```

3. **Deploy**
```bash
vercel
```

4. **Configure Environment**
   - Add environment variable for API URL
   - Update CORS settings in backend

### Option 2: Netlify

1. **Build Production**
```bash
cd client
npm run build
```

2. **Deploy via Netlify CLI**
```bash
npm install -g netlify-cli
netlify deploy --prod --dir=dist
```

3. **Configure Redirects**
Create `client/public/_redirects`:
```
/*    /index.html   200
```

### Option 3: AWS S3 + CloudFront

1. **Build Production**
```bash
cd client
npm run build
```

2. **Create S3 Bucket**
   - Enable static website hosting
   - Upload dist folder contents

3. **Create CloudFront Distribution**
   - Origin: S3 bucket
   - Enable HTTPS
   - Configure custom domain

4. **Update DNS**
   - Point domain to CloudFront distribution

---

## MongoDB Atlas Setup

1. **Create Account** at mongodb.com/cloud/atlas

2. **Create Cluster**
   - Choose cloud provider and region
   - Select free tier or paid plan

3. **Configure Network Access**
   - Add IP addresses (0.0.0.0/0 for all, or specific IPs)

4. **Create Database User**
   - Username and password
   - Grant read/write permissions

5. **Get Connection String**
```
mongodb+srv://username:password@cluster.mongodb.net/triageai?retryWrites=true&w=majority
```

6. **Update Backend .env**
```env
MONGODB_URI=your_atlas_connection_string
```

---

## Environment Variables

### Backend (.env)
```env
NODE_ENV=production
PORT=5000
MONGODB_URI=mongodb+srv://user:pass@cluster.mongodb.net/triageai
JWT_SECRET=your_very_strong_random_secret_key_here
HUGGINGFACE_API_KEY=hf_your_production_api_key
CORS_ORIGIN=https://your-frontend-domain.com
```

### Frontend
Update `client/src/services/api.js`:
```javascript
const API_URL = process.env.NODE_ENV === 'production' 
  ? 'https://your-backend-domain.com/api'
  : 'http://localhost:5000/api';
```

---

## Production Optimizations

### Backend

1. **Add Compression**
```bash
npm install compression
```

```javascript
const compression = require('compression');
app.use(compression());
```

2. **Add Helmet for Security**
```bash
npm install helmet
```

```javascript
const helmet = require('helmet');
app.use(helmet());
```

3. **Add Rate Limiting**
```bash
npm install express-rate-limit
```

```javascript
const rateLimit = require('express-rate-limit');

const limiter = rateLimit({
  windowMs: 15 * 60 * 1000,
  max: 100
});

app.use('/api', limiter);
```

4. **Add Logging**
```bash
npm install winston morgan
```

5. **Enable CORS for Specific Origin**
```javascript
app.use(cors({
  origin: process.env.CORS_ORIGIN,
  credentials: true
}));
```

### Frontend

1. **Optimize Build**
```javascript
// vite.config.js
export default {
  build: {
    minify: 'terser',
    terserOptions: {
      compress: {
        drop_console: true
      }
    }
  }
}
```

2. **Enable Code Splitting**
```javascript
// Use dynamic imports
const AdminDashboard = lazy(() => import('./pages/AdminDashboard'));
```

---

## Monitoring & Maintenance

### PM2 Monitoring
```bash
pm2 monit
pm2 logs triageai-backend
pm2 restart triageai-backend
```

### Database Backups
```bash
# MongoDB Atlas: Enable automatic backups in cluster settings
# Manual backup:
mongodump --uri="mongodb+srv://..." --out=/backup/$(date +%Y%m%d)
```

### Log Rotation
```bash
pm2 install pm2-logrotate
pm2 set pm2-logrotate:max_size 10M
pm2 set pm2-logrotate:retain 7
```

---

## Troubleshooting

### CORS Issues
- Verify CORS_ORIGIN matches frontend domain
- Check protocol (http vs https)
- Ensure credentials are properly configured

### Database Connection Issues
- Verify MongoDB Atlas IP whitelist
- Check connection string format
- Ensure database user has proper permissions

### SSL Certificate Issues
- Renew Let's Encrypt certificates: `sudo certbot renew`
- Check certificate expiration: `sudo certbot certificates`

### Performance Issues
- Enable database indexes
- Implement caching (Redis)
- Use CDN for static assets
- Optimize API queries

---

## Rollback Strategy

1. **Keep Previous Version**
```bash
pm2 save
# Before deploying new version
```

2. **Quick Rollback**
```bash
git revert HEAD
git push
pm2 restart triageai-backend
```

3. **Database Rollback**
```bash
mongorestore --uri="mongodb+srv://..." /backup/20240115
```

---

## Cost Estimation

### Free Tier Options
- **Frontend**: Vercel/Netlify (Free)
- **Backend**: Heroku Free Tier or AWS Free Tier
- **Database**: MongoDB Atlas Free Tier (512MB)
- **Total**: $0/month

### Production Tier
- **Frontend**: Vercel Pro ($20/month)
- **Backend**: AWS EC2 t3.small ($15/month)
- **Database**: MongoDB Atlas M10 ($57/month)
- **Domain**: $12/year
- **SSL**: Free (Let's Encrypt)
- **Total**: ~$92/month

---

## Support & Maintenance

### Regular Tasks
- [ ] Monitor error logs daily
- [ ] Review security updates weekly
- [ ] Backup database weekly
- [ ] Update dependencies monthly
- [ ] Review performance metrics monthly
- [ ] Renew SSL certificates (automatic with Let's Encrypt)

### Emergency Contacts
- Database: MongoDB Atlas Support
- Hosting: Provider support
- DNS: Domain registrar support

---

**Deployment Complete! Your TriageAI application is now live.** 🚀
