const mongoose = require('mongoose');

const scanSchema = new mongoose.Schema({
  url: {
    type: String,
    required: true,
  },
  status: {
    type: String,
    enum: ['pending', 'running', 'completed', 'failed'],
    default: 'pending',
  },
  pagesDiscovered: {
    type: Number,
    default: 0,
  },
  pagesScanned: {
    type: Number,
    default: 0,
  },
  issuesFound: {
    type: Number,
    default: 0,
  },
  score: {
    type: Number,
    default: 0,
  },
  error: {
    type: String,
    default: null,
  },
  createdAt: {
    type: Date,
    default: Date.now,
  },
  completedAt: {
    type: Date,
    default: null,
  },
});

module.exports = mongoose.model('Scan', scanSchema);
