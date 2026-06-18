const mongoose = require('mongoose');

const supplierSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: true,
    trim: true
  },
  empresa: {
    type: String,
    required: true,
    trim: true
  },
  servico: {
    type: String,
    required: true,
    trim: true
  },
  telefone: {
    type: String,
    default: ''
  },
  whatsapp: {
    type: String,
    default: ''
  },
  email: {
    type: String,
    default: '',
    lowercase: true,
    trim: true
  },
  instagram: {
    type: String,
    default: ''
  },
  observacoes: {
    type: String,
    default: ''
  }
}, {
  timestamps: true,
  collection: 'suppliers'
});

module.exports = mongoose.model('Supplier', supplierSchema);
