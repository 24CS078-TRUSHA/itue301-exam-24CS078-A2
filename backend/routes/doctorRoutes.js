const router = require('express').Router();
const asyncHandler = require('../utils/asyncHandler');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const { listDoctors, toggleAvailability } = require('../controllers/doctorController');

router.get('/', asyncHandler(listDoctors));
router.patch('/:id', authGuard, authorize('doctor'), asyncHandler(toggleAvailability));

module.exports = router;
