const EventEmitter = require('events');

class AppointmentEvents extends EventEmitter {}

// Single shared instance: emitter (controller) and listener files both require this same object.
module.exports = new AppointmentEvents();
