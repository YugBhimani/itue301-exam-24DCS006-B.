const Doctor = require('../models/Doctor');
const cache = require('../config/cache');

const DOCTORS_CACHE_KEY = 'doctors:all';

/**
 * GET /api/v1/doctors
 * Returns all doctors, served from node-cache (TTL 60s) when available.
 */
const getDoctors = async (req, res, next) => {
  try {
    const cachedDoctors = cache.get(DOCTORS_CACHE_KEY);

    if (cachedDoctors) {
      res.set('X-Cache', 'HIT');
      return res.status(200).json({
        success: true,
        doctors: cachedDoctors
      });
    }

    const doctors = await Doctor.find().sort({ name: 1 }).lean();
    cache.set(DOCTORS_CACHE_KEY, doctors);

    res.set('X-Cache', 'MISS');
    res.status(200).json({
      success: true,
      doctors
    });
  } catch (error) {
    next(error);
  }
};

/**
 * PATCH /api/v1/doctors/:id
 * Updates a doctor's availability (doctor role only) and invalidates the doctors cache.
 */
const updateDoctorAvailability = async (req, res, next) => {
  try {
    const { isAvailable } = req.body;

    if (typeof isAvailable !== 'boolean') {
      return res.status(400).json({
        success: false,
        message: 'isAvailable must be a boolean value (true or false).'
      });
    }

    const doctor = await Doctor.findByIdAndUpdate(
      req.params.id,
      { isAvailable },
      { new: true, runValidators: true }
    );

    if (!doctor) {
      return res.status(404).json({
        success: false,
        message: 'Doctor not found.'
      });
    }

    // Invalidate cache so next GET /api/v1/doctors fetches fresh data from MongoDB
    cache.del(DOCTORS_CACHE_KEY);

    res.status(200).json({
      success: true,
      doctor
    });
  } catch (error) {
    next(error);
  }
};

module.exports = {
  getDoctors,
  updateDoctorAvailability
};
