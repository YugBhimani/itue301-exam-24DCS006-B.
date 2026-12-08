/**
 * Generates a unique appointment number in the format:
 * MS + timestamp + 3 random digits
 */
const generateAppointmentNo = () => {
  const timestamp = Date.now();
  const randomDigits = Math.floor(100 + Math.random() * 900); // 3-digit random number (100-999)
  return `MS${timestamp}${randomDigits}`;
};

module.exports = generateAppointmentNo;
