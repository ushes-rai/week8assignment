// Ushes Rai
const express = require('express');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const protect = require('../middleware/authMiddleware');

const router = express.Router();

const getCookieOptions = () => ({
  httpOnly: true,
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 24 * 60 * 60 * 1000, // 1 day
});

const issueToken = (res, userId) => {
  const token = jwt.sign({ id: userId }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN || '1d',
  });
  res.cookie('token', token, getCookieOptions());
  return token;
};

const formatUser = (user) => ({
  id: user._id.toString(),
  name: user.name,
  email: user.email,
});

// REGISTER new user (POST /api/auth/register)
router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;

    if (!name || typeof name !== 'string' || name.trim() === '') {
      return res.status(400).json({ message: 'Name is required' });
    }
    if (!email || typeof email !== 'string' || email.trim() === '') {
      return res.status(400).json({ message: 'Email is required' });
    }
    if (!password || typeof password !== 'string' || password.length < 6) {
      return res
        .status(400)
        .json({ message: 'Password must be at least 6 characters' });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const existingUser = await User.findOne({ email: normalizedEmail });
    if (existingUser) {
      return res
        .status(409)
        .json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: name.trim(),
      email: normalizedEmail,
      password,
    });

    const token = issueToken(res, user._id);
    res.status(201).json({
      message: 'Account created successfully',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
});

// LOGIN existing user (POST /api/auth/login)
router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res
        .status(400)
        .json({ message: 'Please enter both email and password' });
    }

    const normalizedEmail = String(email).trim().toLowerCase();
    const user = await User.findOne({ email: normalizedEmail }).select(
      '+password'
    );

    if (!user || !(await user.matchPassword(String(password)))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = issueToken(res, user._id);
    res.status(200).json({
      message: 'Logged in successfully',
      token,
      user: formatUser(user),
    });
  } catch (error) {
    next(error);
  }
});

// RESTORE current session (GET /api/auth/me)
router.get('/me', protect, (req, res) => {
  res.status(200).json({
    token: req.token,
    user: formatUser(req.user),
  });
});

// LOGOUT user (POST /api/auth/logout)
router.post('/logout', (req, res) => {
  res.clearCookie('token', {
    httpOnly: true,
    sameSite: 'lax',
    secure: process.env.NODE_ENV === 'production',
  });
  res.status(200).json({ message: 'Logged out successfully' });
});

module.exports = router;
