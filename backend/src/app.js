const express = require('express');
const cors = require('cors');
require('dotenv').config();

const { connectDB } = require('./config/db');
const errorMiddleware = require('./middlewares/errorMiddleware');

const eventRoutes = require('./routes/eventRoutes');
const guestRoutes = require('./routes/guestRoutes');
const supplierRoutes = require('./routes/supplierRoutes');
const staffRoutes = require('./routes/staffRoutes');
const userRoutes = require('./routes/userRoutes');

// Initialize express app
const app = express();

// Middleware
app.use(cors({
  origin: '*', // Allow all origins for dev simplicity
  credentials: true
}));
app.use(express.json({ limit: '10mb' })); // support larger payloads for guest bulk imports

// Database Connection
connectDB();

// API Health Check
app.get('/api/health', (req, res) => {
  res.json({
    status: 'healthy',
    timestamp: new Date(),
    service: 'Gerenciamento de Cerimonial API'
  });
});

// Mounting Routes
app.use('/api/events', eventRoutes);
app.use('/api/guests', guestRoutes);
app.use('/api/suppliers', supplierRoutes);
app.use('/api/staff', staffRoutes);
app.use('/api/users', userRoutes);

// Centralized Error Handling
app.use(errorMiddleware);

module.exports = app;
