const express = require('express');
const {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus
} = require('../controllers/appointmentController');
const authGuard = require('../middleware/authGuard');
const authorize = require('../middleware/authorize');
const validateAppointment = require('../middleware/validateAppointment');

const router = express.Router();

// Patient: book an appointment (validated before DB access)
router.post('/', authGuard, authorize('patient'), validateAppointment, bookAppointment);

// Patient: view own appointments
router.get('/my', authGuard, authorize('patient'), getMyAppointments);

// Owner: cancel own appointment
router.patch('/:id/cancel', authGuard, cancelAppointment);

// Doctor-only: advance appointment status
router.patch('/:id/status', authGuard, authorize('doctor'), updateAppointmentStatus);

module.exports = router;
