const mongoose = require('mongoose');

const eventStaffSchema = new mongoose.Schema({
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
    index: true
  },
  staff: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Staff',
    required: true,
    index: true
  }
}, {
  timestamps: true,
  collection: 'event_staff'
});

// Avoid duplicate staff for the same event
eventStaffSchema.index({ event: 1, staff: 1 }, { unique: true });

module.exports = mongoose.model('EventStaff', eventStaffSchema);
