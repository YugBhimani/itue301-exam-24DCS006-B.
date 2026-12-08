const dotenv = require('dotenv');
const mongoose = require('mongoose');
const Doctor = require('../models/Doctor');

dotenv.config();

const doctorsData = [
  {
    name: 'Dr. Rahul Patel',
    specialization: 'Cardiologist',
    consultationFee: 800,
    isAvailable: true
  },
  {
    name: 'Dr. Priya Shah',
    specialization: 'Dermatologist',
    consultationFee: 500,
    isAvailable: true
  },
  {
    name: 'Dr. Amit Desai',
    specialization: 'Orthopedic',
    consultationFee: 1000,
    isAvailable: false
  }
];

const seedDoctors = async () => {
  try {
    await mongoose.connect(process.env.MONGO_URI);
    console.log('Connected to MongoDB for doctor seeding...');

    for (const doc of doctorsData) {
      await Doctor.findOneAndUpdate(
        { name: doc.name },
        { $set: doc },
        { upsert: true, new: true, runValidators: true }
      );
    }

    console.log('Doctors seeded successfully (3 doctors).');
    process.exit(0);
  } catch (error) {
    console.error('Error seeding doctors:', error.message);
    process.exit(1);
  }
};

seedDoctors();
