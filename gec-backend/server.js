const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
require('dotenv').config(); 

const app = express();

// -----------------------------------------------------------------------------
// MIDDLEWARE SETUP
// -----------------------------------------------------------------------------
app.use(cors()); 
app.use(express.json()); 

// Note: Removed express.static('/uploads') because we are using Cloudinary now!

// -----------------------------------------------------------------------------
// ROUTE REGISTRATION
// -----------------------------------------------------------------------------
app.use('/api/auth', require('./routes/auth')); 
app.use('/api/attendance', require('./routes/attendance')); 
app.use('/api/staff', require('./routes/staff')); 
app.use('/api/academic', require('./routes/academic')); 
app.use('/api/student', require('./routes/student')); 
app.use('/api/principal', require('./routes/principal')); 
app.use('/api/assignments', require('./routes/assignments')); 
app.use('/api/marks', require('./routes/marks')); 
app.use('/api/materials', require('./routes/materials')); 
app.use('/api/leave', require('./routes/leave')); 
app.use('/api/notice', require('./routes/notice')); 
app.use('/api/query', require('./routes/query')); 
app.use('/api/cms', require('./routes/cms')); 
app.use('/api/grievance', require('./routes/grievance'));
app.use('/api/library', require('./routes/library'));
const academicInchargeRoutes = require('./routes/academicIncharge');
app.use('/api/incharge', academicInchargeRoutes);
app.use('/api/calendar', require('./routes/calendar'));

const financeRoutes = require('./routes/finance');
app.use('/api/finance', financeRoutes);

// Hostel Routes
app.use('/api/hostel', require('./routes/hostel'));

// Root Route
app.get('/', (req, res) => {
    res.status(200).send('GEC Sheohar API is running optimally.');
});

// -----------------------------------------------------------------------------
// DATABASE CONNECTION & AUTO-INITIALIZATION
// -----------------------------------------------------------------------------
const Principal = require('./models/Principal');

mongoose.connect(mongodb+srv://namankumarnaman3_db_user:<Naman2026>@cluster01.ttfu2vn.mongodb.net/?appName=Cluster01)
  .then(async () => {
      console.log("MongoDB connected successfully.");
      
      const principalExists = await Principal.findOne({ role: 'principal' });
      if (!principalExists) {
          console.log("System Initialization: Creating default Principal account...");
          const salt = await bcrypt.genSalt(10);
          const hashedPassword = await bcrypt.hash('Admin@123', salt);
          
          await Principal.create({
              name: 'Dr. Keshavendra Choudhary',
              empId: 'PRIN001',
              email: 'principal@gec.edu',
              department: 'Administration',
              role: 'principal',
              password: hashedPassword
          });
          console.log("Principal Account Created.");
      }
  })
  .catch((error) => {
      console.error("Database connection error:", error.message);
  });

// -----------------------------------------------------------------------------
// START SERVER
// -----------------------------------------------------------------------------
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});