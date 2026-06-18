const mongoose = require('mongoose');

const staffSchema = new mongoose.Schema({
  nome: {
    type: String,
    required: true,
    trim: true
  },
  funcao: {
    type: String,
    required: true,
    enum: [
      'Administrador',
      'Mestre de Cerimônia',
      'Cerimonialista',
      'Recepcionista',
      'Dama de Companhia',
      'Portaria',
      'Apoio'
    ]
  },
  telefone: {
    type: String,
    default: ''
  },
  whatsapp: {
    type: Boolean,
    default: false
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true,
    index: true
  },
  senha: {
    type: String,
    required: true,
    default: '123456' // default password if not provided
  },
  observacoes: {
    type: String,
    default: ''
  },
  status: {
    type: String,
    enum: ['Ativo', 'Inativo'],
    default: 'Ativo'
  }
}, {
  timestamps: true,
  collection: 'staff'
});

module.exports = mongoose.model('Staff', staffSchema);
