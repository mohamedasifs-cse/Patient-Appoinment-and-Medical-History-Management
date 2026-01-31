const mongoose = require('mongoose');

const doctorSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true },
    email: { type: String, required: true, unique: true, lowercase: true, index: true },
    password: { type: String, required: true },
    doctorId: { type: String, unique: true },
    specialization: { type: String, required: true },
    licenseNumber: { type: String, required: true, unique: true },
    phone: { type: String },
    experience: { type: Number }, // Years of experience
    qualification: { type: String },
    availability: [
      {
        day: { 
          type: String, 
          enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'] 
        },
        timeSlots: [
          {
            startTime: { type: String }, // Format: "09:00"
            endTime: { type: String },   // Format: "17:00"
            isAvailable: { type: Boolean, default: true }
          }
        ]
      }
    ],
    isActive: { type: Boolean, default: true }
  },
  { timestamps: true }
);

// Auto-generate doctor ID
doctorSchema.pre('save', async function () {
  if (this.isNew && !this.doctorId) {
    this.doctorId = 'DR' + Date.now() + Math.random().toString(36).substr(2, 4).toUpperCase();
  }
});

// Use 'doctors' collection explicitly
module.exports = mongoose.model('Doctor', doctorSchema, 'doctors');
