const mongoose = require('mongoose');

const pageSchema = new mongoose.Schema({
  scanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Scan',
    required: true,
  },
  url: {
    type: String,
    required: true,
  },
  score: {
    type: Number,
    default: 100,
  },
  issuesCount: {
    type: Number,
    default: 0,
  },
  screenshotPath: {
    type: String,
    default: null,
  },
  scannedAt: {
    type: Date,
    default: Date.now,
  },
});

module.exports = mongoose.model('Page', pageSchema);
