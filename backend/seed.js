// Run once:  npm run seed
// Creates sample doctors (one unavailable) + demo accounts. Safe to run repeatedly.
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const Doctor = require('./models/Doctor');
const User = require('./models/User');

const doctors = [
  { name: 'Dr. Asha Mehta', specialization: 'Cardiology', consultationFee: 800, isAvailable: true },
  { name: 'Dr. Rohan Shah', specialization: 'General Physician', consultationFee: 500, isAvailable: true },
  { name: 'Dr. Neha Patel', specialization: 'Dermatology', consultationFee: 600, isAvailable: false },
  { name: 'Dr. Vikram Joshi', specialization: 'Orthopedics', consultationFee: 700, isAvailable: true },
];

const users = [
  { name: 'Dr. Login Account', email: 'doctor@medislot.com', password: 'Doctor@123', phone: '9000000001', role: 'doctor' },
  { name: 'Admin User', email: 'admin@medislot.com', password: 'Admin@123', phone: '9000000002', role: 'admin' },
  { name: 'Demo Patient', email: 'patient@medislot.com', password: 'Patient@123', phone: '9000000003', role: 'patient' },
];

(async () => {
  await mongoose.connect(process.env.MONGO_URI);
  for (const d of doctors) await Doctor.updateOne({ name: d.name }, d, { upsert: true });
  for (const u of users) {
    if (!(await User.findOne({ email: u.email }))) {
      await User.create({ ...u, password: await bcrypt.hash(u.password, 10) });
    }
  }
  console.log('Seed complete. Demo logins:');
  users.forEach((u) => console.log(`  ${u.role.padEnd(8)} ${u.email} / ${u.password}`));
  await mongoose.disconnect();
})().catch((e) => { console.error(e); process.exit(1); });
