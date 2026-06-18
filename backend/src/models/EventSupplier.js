const mongoose = require('mongoose');

const eventSupplierSchema = new mongoose.Schema({
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
    index: true
  },
  supplier: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Supplier',
    required: true,
    index: true
  }
}, {
  timestamps: true,
  collection: 'event_suppliers'
});

// Avoid duplicate supplier for the same event
eventSupplierSchema.index({ event: 1, supplier: 1 }, { unique: true });

module.exports = mongoose.model('EventSupplier', eventSupplierSchema);
