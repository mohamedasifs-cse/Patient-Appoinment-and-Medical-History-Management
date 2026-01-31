const mongoose = require('mongoose');

const appointmentSchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    doctor: { type: mongoose.Schema.Types.ObjectId, ref: 'Doctor', required: true },
    datetime: { type: Date, required: true },
    reason: { type: String, trim: true },
    status: { type: String, enum: ['pending', 'confirmed', 'completed', 'cancelled'], default: 'pending' },
    patientInfo: {
      name: { type: String },
      email: { type: String },
      phone: { type: String }
    },
    notes: { type: String } // Doctor's notes after appointment
  },
  { timestamps: true }
);

// Use 'appointments' collection explicitly
module.exports = mongoose.model('Appointment', appointmentSchema, 'appointments');
