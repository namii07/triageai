const mongoose = require('mongoose');

const userSchema = new mongoose.Schema({
  name: {
    type: String,
    required: true,
    trim: true
  },
  email: {
    type: String,
    required: true,
    unique: true,
    lowercase: true,
    trim: true
  },
  password: {
    type: String,
    required: true
  },
  role: {
    type: String,
    enum: ['citizen', 'department_admin', 'super_admin'],
    default: 'citizen'
  },
  department: {
    type: String,
    enum: ['Infrastructure', 'Healthcare', 'Education', 'Transport', 'Utilities', 'General', 'All'],
    default: null
  }
}, {
  timestamps: true
});

module.exports = mongoose.model('User', userSchema);
