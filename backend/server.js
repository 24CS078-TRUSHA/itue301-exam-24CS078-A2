require('dotenv').config(); // must run before anything reads process.env
const connectDB = require('./config/db');
require('./listeners/reminderListener'); // register the event listener ONCE at startup
const app = require('./app');

const PORT = process.env.PORT || 5000;

(async () => {
  try {
    if (!process.env.JWT_SECRET) throw new Error('JWT_SECRET is not set in .env');
    await connectDB();
    app.listen(PORT, () => console.log(`MediSlot API running on port ${PORT}`));
  } catch (err) {
    console.error('Failed to start server:', err.message);
    process.exit(1);
  }
})();
