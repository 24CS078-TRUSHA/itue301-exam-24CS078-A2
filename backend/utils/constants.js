// Single source of truth for values shared by models, validators and controllers.
const TIME_SLOTS = ['09:00', '09:30', '10:00', '10:30', '11:00', '11:30', '12:00', '12:30'];
const VISIT_TYPES = ['in-person', 'video'];
// Order matters: a status may only move to the NEXT entry in this array.
const STATUS_FLOW = ['booked', 'checked-in', 'in-consultation', 'completed'];
const ALL_STATUSES = [...STATUS_FLOW, 'cancelled'];
const ROLES = ['patient', 'doctor', 'admin'];

module.exports = { TIME_SLOTS, VISIT_TYPES, STATUS_FLOW, ALL_STATUSES, ROLES };
