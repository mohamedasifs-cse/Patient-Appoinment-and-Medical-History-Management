const express = require('express');
const router = express.Router();
const Schedule = require('../models/Schedule');
const Doctor = require('../models/Doctor');
const { doctorAuth } = require('../middleware/authMiddleware');

// POST /api/schedules/create - Doctor creates schedule for a date
router.post('/create', doctorAuth, async (req, res) => {
  try {
    const { date, dayOfWeek, timeSlots, notes } = req.body;

    if (!date || !dayOfWeek || !timeSlots || timeSlots.length === 0) {
      return res.status(400).json({ message: 'Please provide date, dayOfWeek, and timeSlots' });
    }

    const newSchedule = new Schedule({
      doctor: req.user.id,
      date: new Date(date),
      dayOfWeek,
      timeSlots,
      notes
    });

    const savedSchedule = await newSchedule.save();
    await savedSchedule.populate('doctor', 'name specialization');

    res.status(201).json({
      success: true,
      message: 'Schedule created successfully',
      schedule: savedSchedule
    });
  } catch (error) {
    console.error('Create schedule error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// GET /api/schedules/my-schedules - Get doctor's schedules
router.get('/my-schedules', doctorAuth, async (req, res) => {
  try {
    const schedules = await Schedule.find({ doctor: req.user.id, isActive: true })
      .populate('doctor', 'name specialization')
      .sort({ date: 1 });

    res.json({
      success: true,
      count: schedules.length,
      schedules
    });
  } catch (error) {
    console.error('Get my schedules error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// GET /api/schedules/doctor/:doctorId - Get available schedules for a doctor (for patients)
router.get('/doctor/:doctorId', async (req, res) => {
  try {
    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const schedules = await Schedule.find({
      doctor: req.params.doctorId,
      isActive: true,
      date: { $gte: today }
    })
      .populate('doctor', 'name specialization qualifications experience')
      .sort({ date: 1 });

    res.json({
      success: true,
      count: schedules.length,
      schedules
    });
  } catch (error) {
    console.error('Get doctor schedules error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// PUT /api/schedules/:scheduleId - Update schedule
router.put('/:scheduleId', doctorAuth, async (req, res) => {
  try {
    const { timeSlots, notes, isActive } = req.body;

    const schedule = await Schedule.findById(req.params.scheduleId);
    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }

    // Verify doctor ownership
    if (schedule.doctor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized to update this schedule' });
    }

    if (timeSlots) schedule.timeSlots = timeSlots;
    if (notes !== undefined) schedule.notes = notes;
    if (isActive !== undefined) schedule.isActive = isActive;

    const updated = await schedule.save();
    await updated.populate('doctor', 'name specialization');

    res.json({
      success: true,
      message: 'Schedule updated successfully',
      schedule: updated
    });
  } catch (error) {
    console.error('Update schedule error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

// DELETE /api/schedules/:scheduleId - Delete/deactivate schedule
router.delete('/:scheduleId', doctorAuth, async (req, res) => {
  try {
    const schedule = await Schedule.findById(req.params.scheduleId);
    if (!schedule) {
      return res.status(404).json({ message: 'Schedule not found' });
    }

    // Verify doctor ownership
    if (schedule.doctor.toString() !== req.user.id) {
      return res.status(403).json({ message: 'Unauthorized to delete this schedule' });
    }

    // Soft delete by deactivating
    schedule.isActive = false;
    await schedule.save();

    res.json({
      success: true,
      message: 'Schedule deleted successfully'
    });
  } catch (error) {
    console.error('Delete schedule error:', error.message);
    res.status(500).json({ message: 'Server error: ' + error.message });
  }
});

module.exports = router;
