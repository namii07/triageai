const mongoose = require('mongoose');

const complaintSchema = new mongoose.Schema({
  userId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },
  name: {
    type: String,
    required: true
  },
  email: {
    type: String,
    required: true
  },
  department: {
    type: String,
    required: true
  },
  title: {
    type: String,
    required: true
  },
  description: {
    type: String,
    required: true
  },
  location: {
    type: String,
    required: true
  },
  category: {
    type: String,
    default: 'General'
  },
  sentiment: {
    type: String,
    enum: ['positive', 'negative', 'neutral'],
    default: 'neutral'
  },
  priority: {
    type: String,
    enum: ['High', 'Medium', 'Low'],
    default: 'Medium'
  },
  status: {
    type: String,
    enum: ['Pending', 'In Progress', 'Resolved', 'Rejected', 'Escalated'],
    default: 'Pending'
  },
  slaDeadline: {
    type: Date,
    required: true
  },
  slaBreached: {
    type: Boolean,
    default: false
  },
  escalationLevel: {
    type: Number,
    default: 0
  },
  attachments: [{
    url: String,
    publicId: String,
    filename: String
  }],
  adminNotes: {
    type: String,
    default: ''
  },
  timeline: [{
    action: String,
    by: String,
    timestamp: { type: Date, default: Date.now }
  }]
}, {
  timestamps: true
});

module.exports = mongoose.model('Complaint', complaintSchema);
