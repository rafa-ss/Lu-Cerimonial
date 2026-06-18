const mongoose = require('mongoose');

const eventSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: true,
    trim: true
  },
  tipo: {
    type: String,
    required: true,
    enum: ['Casamento', '15 anos', '1 ano', 'Formatura', 'Corporativo', 'Outro'],
    default: 'Outro'
  },
  data: {
    type: Date,
    required: true
  },
  horario: {
    type: String,
    required: true
  },
  local: {
    type: String,
    required: true
  },
  cliente: {
    type: String,
    required: true
  },
  telefone: {
    type: String,
    required: true
  },
  observacoes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true,
  collection: 'events'
});

module.exports = mongoose.model('Event', eventSchema);
