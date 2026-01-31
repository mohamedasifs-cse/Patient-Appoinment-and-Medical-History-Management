const mongoose = require('mongoose');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    password: { type: String, required: true },
    role: { type: String, enum: ['patient', 'admin'], default: 'patient' },
    patientId: { type: String, unique: true, sparse: true },
    phone: { type: String },
    dateOfBirth: { type: Date },
    gender: { type: String, enum: ['male', 'female', 'other'] },
    address: { type: String }
  },
  { timestamps: true }
);

// Auto-generate patient ID
userSchema.pre('save', async function () {
  if (this.isNew && this.role === 'patient' && !this.patientId) {
    this.patientId = 'P' + Date.now() + Math.random().toString(36).substr(2, 5).toUpperCase();
  }
});

// Use 'patients' collection instead of 'users'
module.exports = mongoose.model('User', userSchema, 'patients');
