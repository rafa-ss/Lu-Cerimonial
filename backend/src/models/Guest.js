const mongoose = require('mongoose');

const guestSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: true,
    trim: true
  },
  telefone: {
    type: String,
    default: ''
  },
  email: {
    type: String,
    default: '',
    lowercase: true,
    trim: true
  },
  acompanhantes: {
    type: Number,
    required: true,
    default: 0
  },
  mesa: {
    type: String,
    default: '' // Dedicated field for Table Number/Name (e.g. "Mesa 10" or "10")
  },
  observacoes: {
    type: String,
    default: ''
  },
  checkedIn: {
    type: Boolean,
    required: true,
    default: false
  },
  checkedInAt: {
    type: Date
  },
  event: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Event',
    required: true,
    index: true
  }
}, {
  timestamps: true,
  collection: 'guests'
});

module.exports = mongoose.model('Guest', guestSchema);
