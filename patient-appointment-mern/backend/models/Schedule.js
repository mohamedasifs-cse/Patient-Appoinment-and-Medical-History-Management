const mongoose = require('mongoose');

const scheduleSchema = new mongoose.Schema(
  {
    doctor: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Doctor',
      required: true,
      index: true
    },
    date: {
      type: Date,
      required: true
    },
    dayOfWeek: {
      type: String,
      enum: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday', 'Sunday'],
      required: true
    },
    timeSlots: [
      {
        startTime: { type: String, required: true }, // Format: "09:00"
        endTime: { type: String, required: true },   // Format: "17:00"
        slotDuration: { type: Number, default: 30 }, // Minutes per slot
        slots: [
          {
            time: { type: String }, // e.g., "09:00", "09:30", "10:00"
            isBooked: { type: Boolean, default: false },
            appointment: {
              type: mongoose.Schema.Types.ObjectId,
              ref: 'Appointment'
            }
          }
        ]
      }
    ],
    isActive: { type: Boolean, default: true },
    notes: { type: String }
  },
  { timestamps: true }
);

// Generate available time slots based on start/end time and duration
scheduleSchema.pre('save', function (next) {
  if (this.isModified('timeSlots')) {
    this.timeSlots.forEach(slot => {
      const slots = [];
      const [startHour, startMin] = slot.startTime.split(':').map(Number);
      const [endHour, endMin] = slot.endTime.split(':').map(Number);
      
      let currentTime = new Date();
      currentTime.setHours(startHour, startMin, 0, 0);
      const endTime = new Date();
      endTime.setHours(endHour, endMin, 0, 0);

      while (currentTime < endTime) {
        slots.push({
          time: `${String(currentTime.getHours()).padStart(2, '0')}:${String(currentTime.getMinutes()).padStart(2, '0')}`,
          isBooked: false
        });
        currentTime.setMinutes(currentTime.getMinutes() + slot.slotDuration);
      }
      
      slot.slots = slots;
    });
  }
  next();
});

module.exports = mongoose.model('Schedule', scheduleSchema, 'schedules');
