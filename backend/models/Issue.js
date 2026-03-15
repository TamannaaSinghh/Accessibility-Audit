const mongoose = require('mongoose');

const issueSchema = new mongoose.Schema({
  scanId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Scan',
    required: true,
  },
  pageId: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'Page',
    required: true,
  },
  pageUrl: {
    type: String,
    required: true,
  },
  ruleId: {
    type: String,
    required: true,
  },
  impact: {
    type: String,
    enum: ['critical', 'serious', 'moderate', 'minor'],
    required: true,
  },
  description: {
    type: String,
    required: true,
  },
  help: {
    type: String,
    default: '',
  },
  helpUrl: {
    type: String,
    default: '',
  },
  wcag: {
    type: [String],
    default: [],
  },
  selector: {
    type: String,
    default: '',
  },
  htmlSnippet: {
    type: String,
    default: '',
  },
});

module.exports = mongoose.model('Issue', issueSchema);
