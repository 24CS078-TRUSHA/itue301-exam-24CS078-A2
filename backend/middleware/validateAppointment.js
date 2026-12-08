const mongoose = require('mongoose');
const { TIME_SLOTS, VISIT_TYPES } = require('../utils/constants');
const { toUtcMidnight, todayUtcMidnight } = require('../utils/dates');

// Rejects bad booking requests with 400 BEFORE any database call.
module.exports = function validateAppointment(req, res, next) {
  const { doctorId, date, timeSlot, visitType } = req.body || {};
  const errors = [];

  if (!doctorId || !mongoose.isValidObjectId(doctorId)) errors.push('doctorId must be a valid ObjectId');

  const parsed = toUtcMidnight(date);
  if (!parsed) errors.push('date must be a valid date in YYYY-MM-DD format');
  else if (parsed < todayUtcMidnight()) errors.push('date cannot be in the past');

  if (!TIME_SLOTS.includes(timeSlot)) errors.push(`timeSlot must be one of: ${TIME_SLOTS.join(', ')}`);

  if (visitType !== undefined && !VISIT_TYPES.includes(visitType)) {
    errors.push(`visitType must be one of: ${VISIT_TYPES.join(', ')}`);
  }

  if (errors.length) return res.status(400).json({ success: false, message: errors.join('; '), errors });
  next();
};
