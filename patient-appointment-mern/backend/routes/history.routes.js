const express = require('express');
const router = express.Router();
const MedicalHistory = require('../models/MedicalHistory');
const User = require('../models/User');
const { auth, isDoctor, isDoctorOrAdmin } = require('../middleware/authMiddleware');

// GET /api/history/my - Get current patient's own medical history
router.get('/my', auth, async (req, res) => {
  try {
    // Only patients can access their own history
    if (req.user.role !== 'patient') {
      return res.status(403).json({ message: 'Only patients can access their medical history' });
    }

    const history = await MedicalHistory.findOne({ patient: req.user.id })
      .populate('patient', 'name email');
    
    if (!history) {
      return res.status(404).json({ message: 'No medical history found' });
    }

    res.json({ history });
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/history/patient/:patientId - Doctor accesses patient history by patient ID
router.get('/patient/:patientId', auth, isDoctor, async (req, res) => {
  try {
    const { patientId } = req.params;

    // Verify patient exists (accepts Mongo _id or custom patientId)
    const patient = await User.findOne({
      role: 'patient',
      $or: [
        { _id: patientId },
        { patientId }
      ]
    });
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    if (patient.role !== 'patient') {
      return res.status(400).json({ message: 'The provided ID does not belong to a patient' });
    }

    // Get patient's medical history
    const history = await MedicalHistory.findOne({ patient: patientId })
      .populate('patient', 'name email');
    
    if (!history) {
      return res.json({ 
        message: 'No medical history found for this patient',
        patient: {
          id: patient._id,
          name: patient.name,
          email: patient.email
        },
        history: null
      });
    }

    res.json({ 
      patient: {
        id: patient._id,
        name: patient.name,
        email: patient.email
      },
      history 
    });
  } catch (error) {
    console.error('Get patient history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/history/my - Create/Update current patient's medical history
router.post('/my', auth, async (req, res) => {
  try {
    // Only patients can create/update their own history
    if (req.user.role !== 'patient') {
      return res.status(403).json({ message: 'Only patients can update their medical history' });
    }

    const { conditions, medications, allergies, notes } = req.body;

    let history = await MedicalHistory.findOne({ patient: req.user.id });

    if (history) {
      // Update existing history
      history.conditions = conditions || history.conditions;
      history.medications = medications || history.medications;
      history.allergies = allergies || history.allergies;
      history.notes = notes || history.notes;
      await history.save();
    } else {
      // Create new history
      history = new MedicalHistory({
        patient: req.user.id,
        conditions: conditions || [],
        medications: medications || [],
        allergies: allergies || [],
        notes: notes || ''
      });
      await history.save();
    }

    await history.populate('patient', 'name email');

    res.json({ 
      message: 'Medical history saved successfully',
      history 
    });
  } catch (error) {
    console.error('Save history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// POST /api/history/patient/:patientId - Doctor adds/updates patient history
router.post('/patient/:patientId', auth, isDoctor, async (req, res) => {
  try {
    const { patientId } = req.params;
    const { conditions, medications, allergies, notes } = req.body;

    // Verify patient exists (accepts Mongo _id or custom patientId)
    const patient = await User.findOne({
      role: 'patient',
      $or: [
        { _id: patientId },
        { patientId }
      ]
    });
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    if (patient.role !== 'patient') {
      return res.status(400).json({ message: 'The provided ID does not belong to a patient' });
    }

    let history = await MedicalHistory.findOne({ patient: patientId });

    if (history) {
      // Update existing history
      history.conditions = conditions || history.conditions;
      history.medications = medications || history.medications;
      history.allergies = allergies || history.allergies;
      history.notes = notes || history.notes;
      await history.save();
    } else {
      // Create new history
      history = new MedicalHistory({
        patient: patientId,
        conditions: conditions || [],
        medications: medications || [],
        allergies: allergies || [],
        notes: notes || ''
      });
      await history.save();
    }

    await history.populate('patient', 'name email');

    res.json({ 
      message: 'Medical history updated successfully',
      history 
    });
  } catch (error) {
    console.error('Update patient history error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

// GET /api/history/search - Doctor searches for patients by email or name
router.get('/search', auth, isDoctor, async (req, res) => {
  try {
    const { query } = req.query;

    if (!query) {
      return res.status(400).json({ message: 'Please provide a search query' });
    }

    // Search patients by name or email
    const patients = await User.find({
      role: 'patient',
      $or: [
        { name: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } }
      ]
    }).select('-password').limit(10);

    res.json({ patients });
  } catch (error) {
    console.error('Search patients error:', error);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
