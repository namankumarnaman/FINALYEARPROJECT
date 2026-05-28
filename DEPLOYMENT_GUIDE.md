# Step-by-Step Deployment Guide: GitHub → Vercel + MongoDB Atlas

## PART 1: PREPARE YOUR CODE FOR DEPLOYMENT

### Step 1.1: Create GitHub Repository (If not already done)
```bash
cd c:\Users\Vikash\FinalYearProject

# Initialize git (if not done)
git init
git add .
git commit -m "Initial commit - GEC Sheohar ERP"
git branch -M main

# Add GitHub remote
git remote add origin https://github.com/vksharma3010/FinalYearProject.git
git push -u origin main
```

### Step 1.2: Create `.env` File (Backend)
Create `gec-backend/.env` file:
```env
PORT=5000
MONGO_URI=mongodb+srv://username:password@cluster.mongodb.net/gec_erp?retryWrites=true&w=majority
JWT_SECRET=your_super_secure_random_key_here_at_least_32_characters
NODE_ENV=production
```

**Generate a strong JWT Secret**:
```bash
node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"
```

### Step 1.3: Create `.env` File (Frontend)
Create `gec-frontend/.env` file:
```env
REACT_APP_API_URL=https://your-backend-domain.com/api
```

⚠️ **DON'T commit `.env` files to GitHub** - Add to `.gitignore`:
```
# gec-backend/.gitignore
.env
.env.local
node_modules/
uploads/
.DS_Store

# gec-frontend/.gitignore
.env
.env.local
node_modules/
build/
.DS_Store
```

### Step 1.4: Update API URL in Code
**In `gec-frontend/src/context/AuthContext.jsx`**, update:
```javascript
// OLD (local development)
const API_URL = 'http://127.0.0.1:5000/api/auth';

// NEW (production ready)
const API_URL = `${process.env.REACT_APP_API_URL}/auth`;
```

**Search all frontend files for hardcoded `http://127.0.0.1:5000`**:
```bash
# Windows PowerShell
grep -r "127.0.0.1:5000" gec-frontend/src --include="*.jsx" --include="*.js"
```

Replace ALL instances with:
```javascript
`${process.env.REACT_APP_API_URL}`
```

---

## PART 2: SET UP MONGODB ATLAS (Cloud Database)

### Step 2.1: Create Free MongoDB Atlas Account
1. Go to https://www.mongodb.com/cloud/atlas
2. Click **"Sign Up"** (or Login if you have account)
3. Create organization and project
4. Select **M0 Free** cluster
5. Choose region close to your location (or India)
6. Wait 5-10 minutes for cluster to be ready

### Step 2.2: Create Database User
1. In MongoDB Atlas dashboard, click **"Database Access"** (left sidebar)
2. Click **"Create Database User"**
3. **Username**: `gec_admin` (or any name)
4. **Password**: Create strong password (copy it!)
5. **Built-in Role**: `Atlas Admin`
6. Click **"Create User"**

### Step 2.3: Add IP Address Whitelist
1. In MongoDB Atlas, click **"Network Access"** (left sidebar)
2. Click **"Add IP Address"**
3. Enter: `0.0.0.0/0` (allows all IPs - for development)
   - ⚠️ In production, add only your server's IP
4. Click **"Confirm"**

### Step 2.4: Get Connection String
1. Click **"Databases"** in sidebar
2. Click **"Connect"** button on your cluster
3. Choose **"Drivers"** → **"Node.js"**
4. Copy connection string:
```
mongodb+srv://gec_admin:PASSWORD@cluster-name.mongodb.net/gec_erp?retryWrites=true&w=majority
```

5. Replace:
   - `gec_admin` with your username
   - `PASSWORD` with your password
   - Keep `gec_erp` as database name

### Step 2.5: Test Connection Locally
```bash
cd gec-backend

# Update .env with your MongoDB connection string
# Then test:
node server.js

# Should show: ✅ MongoDB connected successfully.
```

---

## PART 3: DEPLOY BACKEND (Render.com or Railway.app)

### OPTION A: DEPLOY TO RENDER.COM (Recommended - Simple & Free)

#### Step 3A.1: Push to GitHub First
```bash
git add .
git commit -m "Ready for deployment"
git push origin main
```

#### Step 3A.2: Create Render Account
1. Go to https://render.com
2. Sign up with GitHub
3. Click **"Authorize"** to connect GitHub

#### Step 3A.3: Create New Web Service
1. Click **"New +"** → **"Web Service"**
2. **Connect repository**: Select `FinalYearProject`
3. **Name**: `gec-backend`
4. **Environment**: `Node`
5. **Build Command**: `npm install`
6. **Start Command**: `node server.js`
7. **Plan**: `Free` (for now)
8. Click **"Create Web Service"**

#### Step 3A.4: Add Environment Variables in Render
1. In Render dashboard, go to **Settings** tab
2. Scroll to **"Environment"**
3. Add these variables:
```
MONGO_URI=mongodb+srv://gec_admin:PASSWORD@cluster.mongodb.net/gec_erp?retryWrites=true&w=majority
JWT_SECRET=your_secret_key_here
NODE_ENV=production
PORT=5000
```
4. Click **"Save"**

#### Step 3A.5: Deploy
1. Render auto-deploys from GitHub
2. Wait for build to complete
3. Copy your backend URL: `https://gec-backend-xxxxx.onrender.com`
4. Test: Visit `https://gec-backend-xxxxx.onrender.com/`
   - Should show: "GEC Sheohar API is running optimally."

---

### OPTION B: DEPLOY TO RAILWAY.APP (Alternative - Also Simple)

#### Step 3B.1: Create Railway Account
1. Go to https://railway.app
2. Sign up with GitHub
3. Create new project

#### Step 3B.2: Deploy Backend
1. Click **"Deploy from GitHub Repo"**
2. Select `FinalYearProject`
3. Railway auto-detects Node.js
4. Add environment variables in Railway dashboard:
```
MONGO_URI=mongodb+srv://gec_admin:PASSWORD@cluster.mongodb.net/gec_erp?retryWrites=true&w=majority
JWT_SECRET=your_secret_key_here
NODE_ENV=production
```
5. Click **"Deploy"**
6. Get your backend URL from Railway dashboard

---

## PART 4: DEPLOY FRONTEND (Vercel)

### Step 4.1: Create Vercel Account
1. Go to https://vercel.com
2. Sign up with GitHub
3. Click **"Authorize Vercel"**

### Step 4.2: Import Project
1. Click **"New Project"**
2. Select `FinalYearProject` repository
3. **Root Directory**: `gec-frontend`
4. **Framework**: `React`
5. **Build Command**: `npm run build`
6. **Output Directory**: `build`

### Step 4.3: Add Environment Variables
1. Scroll down to **"Environment Variables"**
2. Add:
```
REACT_APP_API_URL=https://gec-backend-xxxxx.onrender.com/api
```
(Replace with your actual backend URL from Render)

### Step 4.4: Deploy
1. Click **"Deploy"**
2. Wait for deployment (2-3 minutes)
3. Get your frontend URL: `https://gec-sheohar-erp.vercel.app`
4. Test: Visit this URL in browser

---

## PART 5: UPDATE CORS (Backend)

### Step 5.1: Update Backend CORS
Edit `gec-backend/server.js`:
```javascript
const cors = require('cors');

// OLD (allows all origins)
app.use(cors());

// NEW (only allow frontend)
app.use(cors({
    origin: ['https://gec-sheohar-erp.vercel.app', 'http://localhost:3000'],
    credentials: true
}));
```

### Step 5.2: Redeploy Backend
```bash
git add server.js
git commit -m "Update CORS for Vercel domain"
git push origin main

# Render will auto-redeploy
```

---

## PART 6: TEST EVERYTHING

### Test Checklist
```
□ Backend URL works: https://gec-backend-xxxxx.onrender.com/
□ Frontend URL works: https://gec-sheohar-erp.vercel.app
□ Can navigate to Login page
□ Can see login form
□ Try Student login with any credentials (should fail gracefully)
□ Check browser console (F12) for any API errors
□ Check backend logs in Render dashboard for errors
```

### Test with Default Principal Account
After deployment, try logging in:
- **Tab**: Academic
- **Designation**: Principal
- **Email**: `principal@gec.edu`
- **Password**: `Admin@123`

---

## PART 7: TROUBLESHOOTING

### Issue: "Access Denied" on Frontend
**Cause**: CORS not configured correctly
**Fix**: Update backend CORS origin with your Vercel URL

### Issue: "MongoDB connection failed"
**Cause**: Wrong connection string or IP not whitelisted
**Fix**: 
- Verify MongoDB username/password
- Check IP whitelist in MongoDB Atlas (should be 0.0.0.0/0)
- Test connection string locally first

### Issue: API requests timing out
**Cause**: Backend not responding
**Fix**:
- Check if backend deployment completed successfully
- Check environment variables in Render/Railway
- Review backend logs for errors

### Issue: "No token provided"
**Cause**: Frontend not sending JWT token
**Fix**: Make sure `REACT_APP_API_URL` is correctly set in Vercel

### Check Logs
**Render Logs**:
1. Go to Render dashboard
2. Select your service
3. Click **"Logs"** tab
4. See real-time backend logs

**Vercel Logs**:
1. Go to Vercel dashboard
2. Select your project
3. Click **"Deployments"**
4. Click **"View Logs"**

---

## PART 8: PRODUCTION CHECKLIST

Before considering your app "live", complete:

```
SECURITY
□ JWT_SECRET is strong (32+ characters)
□ MongoDB password is strong
□ CORS only allows your Vercel domain
□ Environment variables NOT in code
□ .env files in .gitignore

DATABASE
□ MongoDB Atlas cluster created
□ Database user created with strong password
□ IP whitelist configured (0.0.0.0/0 for now)
□ Connection string tested locally
□ Data backup strategy planned

BACKEND
□ All hardcoded URLs removed
□ Environment variables used for config
□ Error handling implemented
□ CORS headers set correctly
□ Deployed to Render/Railway with auto-restart

FRONTEND
□ API URL uses environment variable
□ All localhost references removed
□ Build succeeds without warnings
□ Deployed to Vercel
□ Auto-deploys on GitHub push

TESTING
□ Student registration/login works
□ Faculty can mark attendance
□ Principal can create staff
□ All dashboards load correctly
□ No console errors in browser (F12)
□ Backend logs show no errors

MONITORING
□ Check Render/Railway dashboards daily
□ Monitor Vercel deployment logs
□ Test API endpoints regularly
□ Monitor database usage (MongoDB free tier: 512MB)
```

---

## QUICK REFERENCE URLS

After deployment, save these:

```
Frontend (Vercel): https://gec-sheohar-erp.vercel.app
Backend API (Render): https://gec-backend-xxxxx.onrender.com
MongoDB Atlas: https://cloud.mongodb.com/v2/

Default Login:
- Email: principal@gec.edu
- Password: Admin@123
- Role: Principal
```

---

## NEXT STEPS AFTER DEPLOYMENT

1. **Share with team**: Give them the Vercel URL
2. **Create more test accounts**: Register some students/faculty for testing
3. **Monitor performance**: Check bandwidth and database usage
4. **Plan scaling**: If app grows, upgrade MongoDB/Render plans
5. **Add more features**: Email notifications, advanced analytics, etc.
6. **Set up monitoring**: Tools like Sentry for error tracking

---

## ADDITIONAL RESOURCES

- **MongoDB Atlas Docs**: https://docs.atlas.mongodb.com/
- **Render Deployment**: https://render.com/docs
- **Vercel Guide**: https://vercel.com/docs
- **JWT Guide**: https://jwt.io/introduction
- **React Environment Variables**: https://create-react-app.dev/docs/adding-custom-environment-variables/

---

**Deployment Status**: 🚀 Ready to Go Live!
