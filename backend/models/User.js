const mongoose = require('mongoose');
const { ROLES } = require('../utils/constants');

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: [true, 'Name is required'], trim: true },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Please provide a valid email address'],
    },
    // select:false => never returned by queries unless .select('+password') is used (login only)
    password: { type: String, required: [true, 'Password is required'], select: false },
    phone: { type: String, match: [/^\d{10}$/, 'Phone must be a 10-digit number'] },
    role: { type: String, enum: ROLES, default: 'patient' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('User', userSchema);
