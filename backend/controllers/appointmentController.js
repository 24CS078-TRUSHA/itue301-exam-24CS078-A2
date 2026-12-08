const mongoose = require('mongoose');
const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const appointmentEvents = require('../events/appointmentEvents');
const { computeFee, generateAppointmentNo } = require('../utils/fee');
const { toUtcMidnight } = require('../utils/dates');
const { STATUS_FLOW } = require('../utils/constants');

const POPULATE = ['doctorId', 'name specialization'];

// POST /api/v1/appointments  (patient)
exports.createAppointment = async (req, res) => {
  const { doctorId, date, timeSlot, visitType = 'in-person' } = req.body; // fee in body (if any) is ignored
  const apptDate = toUtcMidnight(date);

  // (a) doctor must exist and be available
  const doctor = await Doctor.findById(doctorId);
  if (!doctor || !doctor.isAvailable) {
    return res.status(400).json({ success: false, message: 'Doctor does not exist or is not available' });
  }

  // (b) slot clash: same doctor + date + slot with a non-cancelled appointment
  const clash = await Appointment.findOne({ doctorId, date: apptDate, timeSlot, status: { $ne: 'cancelled' } });
  if (clash) {
    return res.status(409).json({ success: false, message: 'This time slot is already booked for the selected doctor' });
  }

  // (c) server-side fee, (d) unique appointmentNo, (e) save
  const appointment = await Appointment.create({
    appointmentNo: generateAppointmentNo(),
    patientId: req.user.id,
    doctorId,
    date: apptDate,
    timeSlot,
    visitType,
    fee: computeFee(doctor.consultationFee, visitType),
  });
  await appointment.populate(...POPULATE);

  // Respond FIRST...
  res.status(201).json({ success: true, message: 'Appointment booked', appointment });

  // ...then trigger background work. emit() does not wait for listeners to finish.
  try {
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: appointment.appointmentNo,
      doctorName: doctor.name,
      date,
      timeSlot,
    });
  } catch (err) {
    console.error('[EVENT] emit failed:', err.message);
  }
};

// GET /api/v1/appointments/my  (patient) - own appointments, newest first
exports.getMyAppointments = async (req, res) => {
  const appointments = await Appointment.find({ patientId: req.user.id })
    .sort({ date: -1, timeSlot: -1 })
    .populate(...POPULATE);
  res.json({ success: true, count: appointments.length, appointments });
};

// GET /api/v1/appointments/doctor (doctor) - clinic appointment queue
exports.getDoctorAppointments = async (req, res) => {
  const appointments = await Appointment.find()
    .sort({ date: 1, timeSlot: 1 })
    .populate(...POPULATE);
  res.json({ success: true, count: appointments.length, appointments });
};

// PATCH /api/v1/appointments/:id/cancel  (owner only)
exports.cancelAppointment = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid appointment id' });

  const appointment = await Appointment.findById(id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

  if (appointment.patientId.toString() !== req.user.id) {
    return res.status(403).json({ success: false, message: 'You can only cancel your own appointments' });
  }
  if (appointment.status !== 'booked') {
    return res.status(400).json({ success: false, message: `Only booked appointments can be cancelled (current status: ${appointment.status})` });
  }

  appointment.status = 'cancelled'; // slot is now free: clash check ignores cancelled
  await appointment.save();
  await appointment.populate(...POPULATE);
  res.json({ success: true, message: 'Appointment cancelled', appointment });
};

// PATCH /api/v1/appointments/:id/status  (doctor) - forward-only, one step at a time
exports.updateStatus = async (req, res) => {
  const { id } = req.params;
  if (!mongoose.isValidObjectId(id)) return res.status(400).json({ success: false, message: 'Invalid appointment id' });

  const appointment = await Appointment.findById(id);
  if (!appointment) return res.status(404).json({ success: false, message: 'Appointment not found' });

  const currentIdx = STATUS_FLOW.indexOf(appointment.status);
  if (currentIdx === -1) {
    return res.status(400).json({ success: false, message: `Cannot change status of a ${appointment.status} appointment` });
  }
  if (currentIdx === STATUS_FLOW.length - 1) {
    return res.status(400).json({ success: false, message: 'Appointment is already completed' });
  }

  const next = STATUS_FLOW[currentIdx + 1];
  const requested = req.body?.status;
  // If a target status is sent it must be exactly the next one (no backward, no skipping).
  if (requested !== undefined && requested !== next) {
    return res.status(400).json({ success: false, message: `Invalid transition: ${appointment.status} -> ${requested}. Next allowed status is "${next}"` });
  }

  appointment.status = next;
  await appointment.save();
  await appointment.populate(...POPULATE);
  res.json({ success: true, message: `Status updated to ${next}`, appointment });
};
