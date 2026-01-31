const express = require('express');
const cors = require('cors');
const dotenv = require('dotenv');
const connectDB = require('./config/db');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req, res, next) => {
  console.log(`${new Date().toISOString()} - ${req.method} ${req.path}`);
  next();
});

// Fail-fast middleware: Check DB connection
const mongoose = require('mongoose');
app.use((req, res, next) => {
  if (mongoose.connection.readyState !== 1) {
    return res.status(503).json({ message: 'Database not connected. Please wait or check server logs.' });
  }
  next();
});

app.get('/', (req, res) => {
  res.json({ status: 'ok', service: 'patient-appointment-backend' });
});

console.log('📌 Loading routes...');
app.use('/api/auth', require('./routes/auth.routes'));
console.log('✅ Auth routes loaded');
app.use('/api/doctors', require('./routes/doctor.routes'));
console.log('✅ Doctor routes loaded');
app.use('/api/schedules', require('./routes/schedule.routes'));
console.log('✅ Schedule routes loaded');
app.use('/api/appointments', require('./routes/appointment.routes'));
console.log('✅ Appointment routes loaded');
app.use('/api/history', require('./routes/history.routes'));
console.log('✅ History routes loaded');
app.use('/api/admin', require('./routes/admin.routes'));
console.log('✅ Admin routes loaded');

// Error handling middleware
app.use((err, req, res, next) => {
  console.error('❌ Error:', err.message);
  res.status(500).json({ message: 'Internal server error: ' + err.message });
});

// Fallback doctor registration endpoint
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Doctor = require('./models/Doctor');
app.post('/api/doctors/register', async (req, res) => {
  try {
    const { name, email, password, specialization, licenseNumber, phone, experience, qualification } = req.body;

    if (!name || !email || !password || !specialization || !licenseNumber) {
      return res.status(400).json({ message: 'Please provide name, email, password, specialization, and license number' });
    }

    const existingDoctor = await Doctor.findOne({ email });
    if (existingDoctor) {
      return res.status(400).json({ message: 'Doctor with this email already exists' });
    }

    const existingLicense = await Doctor.findOne({ licenseNumber });
    if (existingLicense) {
      return res.status(400).json({ message: 'License number already registered' });
    }

    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    const newDoctor = new Doctor({
      name,
      email,
      password: hashedPassword,
      specialization,
      licenseNumber,
      phone: phone || '',
      experience: experience || 0,
      qualification: qualification || ''
    });

    const savedDoctor = await newDoctor.save();

    const token = jwt.sign(
      { id: savedDoctor._id, email: savedDoctor.email, role: 'doctor' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Doctor registration successful',
      token,
      doctor: {
        id: savedDoctor._id,
        doctorId: savedDoctor.doctorId,
        name: savedDoctor.name,
        email: savedDoctor.email,
        specialization: savedDoctor.specialization,
        role: 'doctor'
      }
    });
  } catch (error) {
    console.error('Doctor registration error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

const PORT = process.env.PORT || 3000;

// Start server after DB connection
const startServer = async () => {
  try {
    await connectDB();
    console.log('✅ Database connected successfully!');
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log('✅ Ready to accept requests');
    });
  } catch (err) {
    console.error('❌ Failed to connect to database:', err.message);
    console.log('⚠️  Starting server anyway, will retry DB connection...');
    
    app.listen(PORT, () => {
      console.log(`🚀 Server running on http://localhost:${PORT}`);
      console.log('⚠️  Server started but database not connected');
    });
    
    // Retry connection in background
    const retryInterval = setInterval(async () => {
      try {
        await connectDB();
        console.log('✅ Database reconnected successfully!');
        clearInterval(retryInterval);
      } catch (err) {
        console.warn('⏳ Retrying database connection...');
      }
    }, 5000);
  }
};

startServer();
