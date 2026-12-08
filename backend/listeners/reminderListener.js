const appointmentEvents = require('../events/appointmentEvents');

let isRegistered = false;

/**
 * Registers the 'appointment-booked' listener exactly once.
 * Simulates sending an SMS reminder asynchronously with a 2-second delay.
 */
const registerReminderListener = () => {
  if (isRegistered) return;
  isRegistered = true;

  appointmentEvents.on('appointment-booked', async ({ appointmentNo, doctorName, date, timeSlot }) => {
    try {
      const startTime = new Date().toISOString();
      console.log(`[REMINDER] start [${startTime}] - Sending SMS for ${appointmentNo} (${doctorName}, ${date}, ${timeSlot})`);

      // Simulate a 2-second asynchronous SMS gateway delay without blocking the HTTP response
      await new Promise((resolve) => setTimeout(resolve, 2000));

      const doneTime = new Date().toISOString();
      console.log(`[REMINDER] done [${doneTime}] - SMS reminder sent for ${appointmentNo}`);
    } catch (error) {
      // Catch all listener errors so background processing never crashes the server
      console.error(`[REMINDER] error: ${error.message}`);
    }
  });
};

module.exports = registerReminderListener;
