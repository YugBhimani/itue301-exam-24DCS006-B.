const Appointment = require('../models/Appointment');
const Doctor = require('../models/Doctor');
const generateAppointmentNo = require('../utils/generateAppointmentNo');
const appointmentEvents = require('../events/appointmentEvents');

const ALLOWED_TRANSITIONS = {
  booked: 'checked-in',
  'checked-in': 'in-consultation',
  'in-consultation': 'completed'
};

/**
 * POST /api/v1/appointments
 * Books a new appointment for the authenticated patient.
 * Computes fee server-side, checks slot availability, and emits 'appointment-booked' asynchronously.
 */
const bookAppointment = async (req, res, next) => {
  try {
    const { doctorId, date, timeSlot, visitType } = req.body;

    // Normalize date to UTC midnight for consistent same-day slot comparisons
    const parsedDate = new Date(date);
    const normalizedDate = new Date(
      Date.UTC(parsedDate.getUTCFullYear(), parsedDate.getUTCMonth(), parsedDate.getUTCDate())
    );

    const doctor = await Doctor.findById(doctorId);
    if (!doctor) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor does not exist.'
      });
    }

    if (!doctor.isAvailable) {
      return res.status(400).json({
        success: false,
        message: 'Selected doctor is currently unavailable.'
      });
    }

    // Check for an active (non-cancelled) appointment in the same doctor, date, and timeSlot
    const existingAppointment = await Appointment.findOne({
      doctorId,
      date: normalizedDate,
      timeSlot,
      status: { $ne: 'cancelled' }
    });

    if (existingAppointment) {
      return res.status(409).json({
        success: false,
        message: 'This time slot is already booked for the selected doctor.'
      });
    }

    // Never trust client-submitted fees; calculate payable fee strictly on the server
    const resolvedVisitType = visitType || 'in-person';
    const fee =
      resolvedVisitType === 'video'
        ? Math.round(doctor.consultationFee * 0.8)
        : doctor.consultationFee;

    // Retry appointmentNo generation up to 3 times if a random duplicate key occurs
    let savedAppointment = null;
    for (let attempt = 0; attempt < 3; attempt += 1) {
      try {
        const appointmentNo = generateAppointmentNo();
        savedAppointment = await Appointment.create({
          appointmentNo,
          patientId: req.user.id,
          doctorId,
          date: normalizedDate,
          timeSlot,
          visitType: resolvedVisitType,
          fee,
          status: 'booked'
        });
        break;
      } catch (err) {
        const isDuplicateAppointmentNo =
          err.code === 11000 && err.keyPattern && err.keyPattern.appointmentNo;
        if (!isDuplicateAppointmentNo || attempt === 2) {
          throw err;
        }
      }
    }

    // Emit reminder event asynchronously; do not await so HTTP 201 returns immediately
    appointmentEvents.emit('appointment-booked', {
      appointmentNo: savedAppointment.appointmentNo,
      doctorName: doctor.name,
      date: normalizedDate.toISOString().split('T')[0],
      timeSlot: savedAppointment.timeSlot
    });

    res.status(201).json({
      success: true,
      message: 'Appointment booked successfully.',
      appointment: savedAppointment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * GET /api/v1/appointments/my
 * Returns all appointments belonging to the logged-in patient, sorted by date descending.
 */
const getMyAppointments = async (req, res, next) => {
  try {
    const appointments = await Appointment.find({ patientId: req.user.id })
      .sort({ date: -1 })
      .populate('doctorId', 'name specialization');

    res.status(200).json({
      success: true,
      appointments
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/appointments/:id/cancel
 * Cancels an appointment owned by the logged-in patient if its status is 'booked'.
 */
const cancelAppointment = async (req, res, next) => {
  try {
    const lookupId = req.params.id;
    const appointment = lookupId.startsWith('MS')
      ? await Appointment.findOne({ appointmentNo: lookupId })
      : await Appointment.findById(lookupId);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.'
      });
    }

    // Only the patient who owns the appointment may cancel it
    if (appointment.patientId.toString() !== req.user.id) {
      return res.status(403).json({
        success: false,
        message: 'You are not authorized to cancel another patient\'s appointment.'
      });
    }

    if (appointment.status !== 'booked') {
      return res.status(400).json({
        success: false,
        message: 'Only appointments with status "booked" can be cancelled.'
      });
    }

    appointment.status = 'cancelled';
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    res.status(200).json({
      success: true,
      message: 'Appointment cancelled successfully.',
      appointment
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/appointments/:id/status
 * Advances an appointment's status along the allowed forward-only workflow (doctor role only).
 */
const updateAppointmentStatus = async (req, res, next) => {
  try {
    const { status: newStatus } = req.body;

    if (!newStatus) {
      return res.status(400).json({
        success: false,
        message: 'New status is required.'
      });
    }

    const lookupId = req.params.id;
    const appointment = lookupId.startsWith('MS')
      ? await Appointment.findOne({ appointmentNo: lookupId })
      : await Appointment.findById(lookupId);

    if (!appointment) {
      return res.status(404).json({
        success: false,
        message: 'Appointment not found.'
      });
    }

    const expectedNextStatus = ALLOWED_TRANSITIONS[appointment.status];
    if (!expectedNextStatus || expectedNextStatus !== newStatus) {
      return res.status(400).json({
        success: false,
        message: `Invalid status transition from "${appointment.status}" to "${newStatus}".`
      });
    }

    appointment.status = newStatus;
    await appointment.save();
    await appointment.populate('doctorId', 'name specialization');

    res.status(200).json({
      success: true,
      message: 'Appointment status updated successfully.',
      appointment
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  bookAppointment,
  getMyAppointments,
  cancelAppointment,
  updateAppointmentStatus
};
