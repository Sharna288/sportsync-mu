const path = require('path');
const express = require('express');
const cors = require('cors');
const authRoutes = require('./routes/authRoutes');
const clubRoutes = require('./routes/clubRoutes');
const adminRoutes = require('./routes/adminRoutes');
const memberRoutes = require('./routes/memberRoutes'); // <--- ১. এখানে ইম্পোর্ট করুন
const assistantController = require('./controllers/assistantController');
const { asyncHandler } = require('./middleware/asyncHandler');
const { notFoundHandler, errorHandler } = require('./middleware/errors');

function createApp() {
  const app = express();
  const publicDirectory = path.resolve(__dirname, '..', 'public');
  app.set('trust proxy', 1);
  app.use(cors({ origin: process.env.CLIENT_URL || true }));
  app.use(express.json({ limit: '1mb' }));
  app.use(express.urlencoded({ extended: true }));

  app.get('/api/health', (_request, response) => response.json({ status: 'ok' }));
  app.use('/api/auth', authRoutes);
  app.post('/api/assistant', asyncHandler(assistantController.clubAssistant));
  app.use('/api/members', memberRoutes); // <--- ২. এখানে API রুটটি বসান
  app.use('/api', clubRoutes);
  app.use('/api/admin', adminRoutes);
  app.use(express.static(publicDirectory));
  
  app.get('*', (request, response, next) => {
    if (request.path.startsWith('/api/')) return next();
    response.sendFile(path.join(publicDirectory, 'index.html'));
  });
  
  app.use(notFoundHandler);
  app.use(errorHandler);
  return app;
}

module.exports = { createApp };