const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  supabase_id: {
    type: String,
    required: true,
    unique: true,
    index: true
  },
  nome: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true,
    lowercase: true,
    trim: true
  },
  telefone: {
    type: String,
    default: ''
  },
  empresa: {
    type: String,
    default: ''
  },
  role: {
    type: String,
    enum: ['super_admin', 'regular'],
    default: 'regular'
  }
}, {
  timestamps: true,
  collection: 'users'
});

module.exports = mongoose.model('User', userSchema);
