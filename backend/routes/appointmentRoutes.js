const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');
const ctrl = require('../controllers/appointmentController');

// Every route below needs a valid JWT.
router.use(authGuard);

router.post('/', authorize('patient'), validateAppointment, asyncHandler(ctrl.createAppointment));
router.get('/my', authorize('patient'), asyncHandler(ctrl.getMyAppointments));
router.patch('/:id/cancel', asyncHandler(ctrl.cancelAppointment)); // ownership checked in controller
router.patch('/:id/status', authorize('doctor'), asyncHandler(ctrl.updateStatus));

module.exports = router;
