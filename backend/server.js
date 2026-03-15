const express = require('express');
const cors = require('cors');
const mongoose = require('mongoose');
const path = require('path');

const scanRoutes = require('./routes/scanRoutes');
const resultsRoutes = require('./routes/resultsRoutes');
const reportRoutes = require('./routes/reportRoutes');

const app = express();
const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://127.0.0.1:27017/accessibility-audit';

// Middleware
app.use(cors());
app.use(express.json());

// Serve screenshots as static files
app.use('/screenshots', express.static(path.join(__dirname, 'screenshots')));

// Routes
app.use('/api/scan', scanRoutes);
app.use('/api/results', resultsRoutes);
app.use('/api/report', reportRoutes);

// Health check
app.get('/api/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Connect to MongoDB and start server
mongoose
  .connect(MONGO_URI)
  .then(() => {
    console.log('Connected to MongoDB');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  })
  .catch((err) => {
    console.error('MongoDB connection error:', err.message);
    console.log('Starting server without MongoDB...');
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT} (no database)`);
    });
  });

module.exports = app;
