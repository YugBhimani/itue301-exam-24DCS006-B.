const express = require('express');
const { getDoctors, updateDoctorAvailability } = require('../controllers/doctorController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');

const router = express.Router();

// Public: list all doctors (cached with node-cache)
router.get('/', getDoctors);

// Doctor-only: update availability and invalidate cache
router.patch('/:id', authGuard, authorize('doctor'), updateDoctorAvailability);

module.exports = router;
