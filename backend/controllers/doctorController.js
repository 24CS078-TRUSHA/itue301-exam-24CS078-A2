const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');
const { cache, DOCTORS_KEY } = require('../utils/cache');

// GET /api/v1/doctors  (public) - cached for 60s; X-Cache header shows HIT or MISS
exports.listDoctors = async (req, res) => {
  const cached = cache.get(DOCTORS_KEY);
  if (cached) {
    res.set('X-Cache', 'HIT');
    return res.json({ success: true, count: cached.length, doctors: cached });
  }
  const doctors = await Doctor.find().sort({ name: 1 }).lean();
  cache.set(DOCTORS_KEY, doctors);
  res.set('X-Cache', 'MISS');
  res.json({ success: true, count: doctors.length, doctors });
};

// PATCH /api/v1/doctors/:id  (doctor) - toggle isAvailable, then invalidate the cache
exports.toggleAvailability = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid doctor id' });

  const doctor = await Doctor.findById(id);
  if (!doctor) return res.status(404).json({ success: false, message: 'Doctor not found' });

  // explicit boolean in body wins, otherwise flip the current value
  doctor.isAvailable = typeof req.body?.isAvailable === 'boolean' ? req.body.isAvailable : !doctor.isAvailable;
  await doctor.save();

  cache.del(DOCTORS_KEY); // next GET /doctors is a MISS and shows fresh data
  res.json({ success: true, message: 'Availability updated', doctor });
};
