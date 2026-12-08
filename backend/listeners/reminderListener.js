const appointmentEvents = require('../events/appointmentEvents');

const delay = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

// Listener runs AFTER the 201 response has been sent (the controller emits post-response).
appointmentEvents.on('appointment-booked', async (data) => {
  try {
    console.log(`[REMINDER] start ${new Date().toISOString()} - SMS to patient for ${data.appointmentNo} (${data.doctorName}, ${data.date} ${data.timeSlot})`);
    await delay(2000); // simulate a slow SMS gateway
    console.log(`[REMINDER] done  ${new Date().toISOString()} - ${data.appointmentNo}`);
  } catch (err) {
    // Never let a listener error crash the server.
    console.error('[REMINDER] failed:', err.message);
  }
});

// Safety net: an unhandled 'error' event on an EventEmitter would throw and crash the process.
appointmentEvents.on('error', (err) => console.error('[EVENT ERROR]', err.message));
