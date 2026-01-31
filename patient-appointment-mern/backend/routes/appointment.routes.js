const express = require('express');
const router = express.Router();
const Appointment = require('../models/Appointment');
const User = require('../models/User');
const Doctor = require('../models/Doctor');
const { patientAuth, doctorAuth } = require('../middleware/authMiddleware');

// POST /api/appointments - Book appointment (patient only)
router.post('/', patientAuth, async (req, res) => {
  try {
    const { doctorId, datetime, reason } = req.body;

    // Validation
    if (!doctorId || !datetime) {
      return res.status(400).json({ message: 'Please provide doctor and appointment datetime' });
    }

    // Check if doctor exists
    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(404).json({ message: 'Doctor not found' });
    }

    if (!doctor.isActive) {
      return res.status(400).json({ message: 'Doctor is not currently available' });
    }

    // Get patient info
    const patient = await User.findById(req.user.id);
    if (!patient) {
      return res.status(404).json({ message: 'Patient not found' });
    }

    // Check if datetime is in the future
    if (new Date(datetime) < new Date()) {
      return res.status(400).json({ message: 'Appointment datetime must be in the future' });
    }

    // Create appointment
    const appointment = new Appointment({
      patient: req.user.id,
      doctor: doctorId,
      datetime,
      reason,
      patientInfo: {
        name: patient.name,
        email: patient.email,
        phone: patient.phone
      }
    });

    await appointment.save();

    // ---------------------------------------------------
    // AUTOMATIC HISTORY UPDATE
    // ---------------------------------------------------
    const MedicalHistory = require('../models/MedicalHistory');
    try {
      let history = await MedicalHistory.findOne({ patient: req.user.id });
      if (!history) {
        history = new MedicalHistory({
          patient: req.user.id,
          conditions: [],
          medications: [],
          allergies: [],
          notes: ''
        });
      }

      const noteEntry = `[${new Date(datetime).toLocaleDateString()}] Appointment with Dr. ${doctor.name} for: ${reason}\n`;
      history.notes = (history.notes || '') + noteEntry;
      await history.save();
    } catch (historyErr) {
      console.error('Failed to auto-update medical history:', historyErr.message);
      // Don't fail the appointment booking, just log error
    }
    // ---------------------------------------------------

    // Populate doctor info for response
    await appointment.populate('doctor', 'name specialization email');

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully',
      appointment
    });
  } catch (error) {
    console.error('Book appointment error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// GET /api/appointments - Get all appointments for logged-in patient
router.get('/', patientAuth, async (req, res) => {
  try {
    const appointments = await Appointment.find({ patient: req.user.id })
      .populate('doctor', 'name specialization email phone')
      .sort({ datetime: -1 });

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

// GET /api/appointments/:id - Get specific appointment
router.get('/:id', patientAuth, async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.user.id
    }).populate('doctor', 'name specialization email phone');

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    res.json({
      success: true,
      appointment
    });
  } catch (error) {
    console.error('Get appointment error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// PUT /api/appointments/:id - Update appointment (patient can reschedule)
router.put('/:id', patientAuth, async (req, res) => {
  try {
    const { datetime, reason } = req.body;

    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.user.id
    });

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (appointment.status === 'completed' || appointment.status === 'cancelled') {
      return res.status(400).json({ message: `Cannot update ${appointment.status} appointment` });
    }

    if (datetime) {
      if (new Date(datetime) < new Date()) {
        return res.status(400).json({ message: 'Appointment datetime must be in the future' });
      }
      appointment.datetime = datetime;
    }

    if (reason !== undefined) {
      appointment.reason = reason;
    }

    await appointment.save();
    await appointment.populate('doctor', 'name specialization email phone');

    res.json({
      success: true,
      message: 'Appointment updated successfully',
      appointment
    });
  } catch (error) {
    console.error('Update appointment error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// DELETE /api/appointments/:id - Cancel appointment
router.delete('/:id', patientAuth, async (req, res) => {
  try {
    const appointment = await Appointment.findOne({
      _id: req.params.id,
      patient: req.user.id
    });

    if (!appointment) {
      return res.status(404).json({ message: 'Appointment not found' });
    }

    if (appointment.status === 'completed') {
      return res.status(400).json({ message: 'Cannot cancel completed appointment' });
    }

    appointment.status = 'cancelled';
    await appointment.save();

    res.json({
      success: true,
      message: 'Appointment cancelled successfully',
      appointment
    });
  } catch (error) {
    console.error('Cancel appointment error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

module.exports = router;
