const express = require('express');
const cors = require('cors');
const requestLogger = require('./middleware/requestLogger');
const { notFound, errorHandler } = require('./middleware/errorHandler');

const app = express();

app.use(requestLogger); // global: logs every request, including 404s
app.use(cors()); // lets the Vite dev server (localhost:5173) call this API
app.use(express.json());

app.get('/api/v1/health', (req, res) => res.json({ success: true, status: 'ok' }));
app.use('/api/v1/auth', require('./routes/authRoutes'));
app.use('/api/v1/doctors', require('./routes/doctorRoutes'));
app.use('/api/v1/appointments', require('./routes/appointmentRoutes'));

app.use(notFound); // unknown routes -> structured JSON
app.use(errorHandler); // MUST be last

module.exports = app;
