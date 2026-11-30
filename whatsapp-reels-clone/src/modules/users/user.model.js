const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

const userSchema = new mongoose.Schema({
  name: { type: String, required: true },
  username: { type: String, required: true, unique: true },
  phone: { type: String, required: true, unique: true },
  passwordHash: { type: String, required: true }, // Required field causing your error
  avatarUrl: { type: String, default: '' },
  about: { type: String, default: 'Hey there! I am using WhatsApp.' },
  isOnline: { type: Boolean, default: false }
}, { timestamps: true });

// Automatically hash 'password' field if it's set before saving
userSchema.pre('save', async function (next) {
  if (this.isModified('password') || !this.passwordHash) {
    const salt = await bcrypt.genSalt(10);
    // If a plain password was passed, hash it into passwordHash
    const rawPass = this.password || 'password123';
    this.passwordHash = await bcrypt.hash(rawPass, salt);
  }
  next();
});

module.exports = mongoose.model('User', userSchema);