const User = require('../users/user.model');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { JWT_SECRET } = require('../../config/env.config');

const generateToken = (userId) => {
  return jwt.sign({ id: userId }, JWT_SECRET || 'fallback_secret', { expiresIn: '7d' });
};

exports.register = async (req, res, next) => {
  try {
    const { name, username, phone, password } = req.body;
    const identifier = phone || username;

    let existingUser = await User.findOne({ $or: [{ username: identifier }, { phone: identifier }] });
    if (existingUser) {
      return res.status(400).json({ message: 'User with this phone/username already exists. Please log in instead.' });
    }

    const plainPassword = password || 'password123';
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash(plainPassword, salt);

    const user = await User.create({
      name: name || 'WhatsApp User',
      username: identifier,
      phone: identifier,
      passwordHash: hashedPassword
    });

    const token = generateToken(user._id);
    res.status(201).json({ token, user });
  } catch (error) {
    next(error);
  }
};

exports.login = async (req, res, next) => {
  try {
    const { username, phone, password } = req.body;
    const identifier = phone || username;

    let user = await User.findOne({ $or: [{ username: identifier }, { phone: identifier }] });

    // If user doesn't exist during phone login, automatically create their account or prompt them nicely
    if (!user) {
      const salt = await bcrypt.genSalt(10);
      const hashedPassword = await bcrypt.hash(password || 'password123', salt);

      user = await User.create({
        name: 'WhatsApp User',
        username: identifier,
        phone: identifier,
        passwordHash: hashedPassword
      });
    }

    const token = generateToken(user._id);
    res.json({ token, user });
  } catch (error) {
    next(error);
  }
};