const mongoose = require('mongoose');

const medicalHistorySchema = new mongoose.Schema(
  {
    patient: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true },
    conditions: [{ type: String }],
    medications: [{ type: String }],
    allergies: [{ type: String }],
    notes: { type: String },
  },
  { timestamps: true }
);

// Use 'medicalhistories' collection explicitly
module.exports = mongoose.model('MedicalHistory', medicalHistorySchema, 'medicalhistories');
