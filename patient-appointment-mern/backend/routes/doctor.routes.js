const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const Doctor = require('../models/Doctor');
const MedicalHistory = require('../models/MedicalHistory');
const Appointment = require('../models/Appointment');
const { auth, doctorAuth } = require('../middleware/authMiddleware');

// Helper function for retries
const retryOperation = async (operation, maxRetries = 5, delay = 2000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (err) {
      if (i === maxRetries - 1) throw err;
      if (err.name === 'MongoNetworkError' || err.name === 'MongoServerSelectionError' || err.name === 'MongooseServerSelectionError') {
        console.log(`Retry attempt ${i + 1}/${maxRetries} after ${delay}ms...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        throw err;
      }
    }
  }
};

// POST /api/doctors/register - Register new doctor
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, specialization, licenseNumber, phone, experience, qualification } = req.body;

    // Validation
    if (!name || !email || !password || !specialization || !licenseNumber) {
      return res.status(400).json({
        message: 'Please provide name, email, password, specialization, and license number'
      });
    }

    // Check if doctor already exists with retry
    let existingDoctor = null;
    try {
      existingDoctor = await retryOperation(() => Doctor.findOne({ email }));
    } catch (err) {
      console.error('Error checking existing doctor email:', err.message);
      return res.status(503).json({ message: 'Database connection issue. Please try again.' });
    }

    if (existingDoctor) {
      return res.status(400).json({ message: 'Doctor with this email already exists' });
    }

    // Check if license number already exists with retry
    let existingLicense = null;
    try {
      existingLicense = await retryOperation(() => Doctor.findOne({ licenseNumber }));
    } catch (err) {
      console.error('Error checking existing license:', err.message);
      return res.status(503).json({ message: 'Database connection issue. Please try again.' });
    }

    if (existingLicense) {
      return res.status(400).json({ message: 'License number already registered' });
    }

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new doctor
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

    // Save with retry
    let savedDoctor = null;
    try {
      savedDoctor = await retryOperation(() => newDoctor.save());
    } catch (err) {
      console.error('Error saving doctor:', err.message);
      return res.status(503).json({ message: 'Database connection issue. Please try again.' });
    }

    // Generate JWT token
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
    console.error('Stack:', error.stack);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// POST /api/doctors/login - Doctor login
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find doctor by email with retry
    let doctor = null;
    try {
      doctor = await retryOperation(() => Doctor.findOne({ email }));
    } catch (err) {
      console.error('Error finding doctor:', err.message);
      return res.status(503).json({ message: 'Database connection issue. Please try again.' });
    }

    if (!doctor) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, doctor.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check if doctor is active
    if (!doctor.isActive) {
      return res.status(401).json({ message: 'Account is deactivated. Please contact admin.' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: doctor._id, email: doctor.email, role: 'doctor' },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      doctor: {
        id: doctor._id,
        doctorId: doctor.doctorId,
        name: doctor.name,
        email: doctor.email,
        specialization: doctor.specialization,
        role: 'doctor'
      }
    });
  } catch (error) {
    console.error('Doctor login error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// GET /api/doctors - Get all active doctors (for patients to choose)
router.get('/', async (req, res) => {
  try {
    const doctors = await Doctor.find({ isActive: true })
      .select('-password')
      .sort({ name: 1 });

    res.json({
      success: true,
      count: doctors.length,
      doctors
    });
  } catch (error) {
    console.error('Get doctors error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// GET /api/doctors/profile - Get doctor profile (protected)
router.get('/profile', doctorAuth, async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.user.id).select('-password');
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }
    res.json({ success: true, doctor });
  } catch (error) {
    console.error('Get profile error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// PUT /api/doctors/schedule - Set/Update doctor's availability schedule
router.put('/schedule', doctorAuth, async (req, res) => {
  try {
    const { availability } = req.body;

    if (!availability || !Array.isArray(availability)) {
      return res.status(400).json({ message: 'Please provide valid availability schedule' });
    }

    const doctor = await Doctor.findByIdAndUpdate(
      req.user.id,
      { availability },
      { new: true, runValidators: true }
    ).select('-password');

    res.json({
      success: true,
      message: 'Schedule updated successfully',
      doctor
    });
  } catch (error) {
    console.error('Update schedule error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// GET /api/doctors/appointments - Get all appointments for the doctor
router.get('/appointments', doctorAuth, async (req, res) => {
  try {
    const appointments = await Appointment.find({ doctor: req.user.id })
      .populate('patient', 'name email patientId phone')
      .sort({ datetime: 1 });

    res.json({
      success: true,
      count: appointments.length,
      appointments
    });
  } catch (error) {
    console.error('Get appointments error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// GET /api/doctors/patients/:patientId/history - View patient's medical history
router.get('/patients/:patientId/history', doctorAuth, async (req, res) => {
  try {
    const medicalHistory = await MedicalHistory.findOne({
      patient: req.params.patientId
    }).populate('patient', 'name email patientId');

    if (!medicalHistory) {
      return res.status(404).json({ message: 'Medical history not found for this patient' });
    }

    res.json({
      success: true,
      medicalHistory
    });
  } catch (error) {
    console.error('Get patient history error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// GET /api/doctors/:doctorId/availability - Get specific doctor's availability
router.get('/:doctorId/availability', async (req, res) => {
  try {
    const doctor = await Doctor.findById(req.params.doctorId)
      .select('name specialization availability');

    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    res.json({
      success: true,
      doctor
    });
  } catch (error) {
    console.error('Get availability error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

module.exports = router;
