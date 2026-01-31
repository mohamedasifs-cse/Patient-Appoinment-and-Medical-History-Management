const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { auth } = require('../middleware/authMiddleware');
const Doctor = require('../models/Doctor');

// Register doctor via auth namespace (fallback)
router.post('/register-doctor', async (req, res) => {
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
    console.error('Register doctor via auth error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// Helper function for retries
const retryOperation = async (operation, maxRetries = 5, delay = 2000) => {
  for (let i = 0; i < maxRetries; i++) {
    try {
      return await operation();
    } catch (err) {
      if (i === maxRetries - 1) throw err;
      if (err.name === 'MongoNetworkError' || err.name === 'MongoServerSelectionError' || err.name === 'MongooseServerSelectionError') {
        console.log(`⚠️ Retry attempt ${i + 1}/${maxRetries} after ${delay}ms due to ${err.name}...`);
        await new Promise(resolve => setTimeout(resolve, delay));
      } else {
        throw err;
      }
    }
  }
};

// POST /api/auth/register - Register new patient
router.post('/register', async (req, res) => {
  try {
    const { name, email, password, role } = req.body;

    // Validation
    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Please provide name, email, and password' });
    }

    // Check if user already exists with retry
    let existingUser = null;
    try {
      existingUser = await retryOperation(() => User.findOne({ email }));
    } catch (err) {
      console.error('Error checking existing user:', err.message);
      return res.status(503).json({ message: 'Database connection issue. Please try again.' });
    }

    if (existingUser) {
      return res.status(400).json({ message: 'User with this email already exists' });
    }

    // Only allow patient registration through public endpoint
    // Doctors and admins should be created by admin
    const userRole = role === 'patient' ? 'patient' : 'patient';

    // Hash password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(password, salt);

    // Create new user
    const newUser = new User({
      name,
      email,
      password: hashedPassword,
      role: userRole
    });

    // Save with retry
    let savedUser = null;
    try {
      savedUser = await retryOperation(() => newUser.save());
    } catch (err) {
      console.error('Error saving user:', err.message);
      return res.status(503).json({ message: 'Database connection issue. Please try again.' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: savedUser._id, email: savedUser.email, role: savedUser.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'Registration successful',
      token,
      user: {
        id: savedUser._id,
        name: savedUser.name,
        email: savedUser.email,
        role: savedUser.role
      }
    });
  } catch (error) {
    console.error('Registration error:', error.message);
    console.error('Stack:', error.stack);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// POST /api/auth/login - Login for all user types
router.post('/login', async (req, res) => {
  try {
    const { email, password, role } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ message: 'Please provide email and password' });
    }

    // Find user by email with retry
    let user = null;
    try {
      user = await retryOperation(() => User.findOne({ email }));
    } catch (err) {
      console.error('Error finding user:', err.message);
      return res.status(503).json({ message: 'Database connection issue. Please try again.' });
    }

    if (!user) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Check if role matches (if role is provided)
    if (role && user.role !== role) {
      return res.status(401).json({ message: `Invalid credentials for ${role} login` });
    }

    // Verify password
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { id: user._id, email: user.email, role: user.role },
      process.env.JWT_SECRET,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        name: user.name,
        email: user.email,
        role: user.role
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    res.status(500).json({ message: 'Server error during login' });
  }
});

// GET /api/auth/me - Get current user info
router.get('/me', auth, async (req, res) => {
  try {
    const user = await User.findById(req.user.id).select('-password');
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }
    res.json({ user });
  } catch (error) {
    console.error('Get user error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
