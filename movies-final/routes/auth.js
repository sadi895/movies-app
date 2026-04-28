const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { body, validationResult } = require('express-validator');
const User = require('../models/User');

// Task 8 - GET /auth/register
router.get('/register', (req, res) => {
  if (req.session.userId) return res.redirect('/movies');
  res.render('auth/register', { errors: [], old: {} });
});

// Task 8 - POST /auth/register with validation
router.post(
  '/register',
  [
    body('username')
      .trim()
      .notEmpty().withMessage('Username is required')
      .isLength({ min: 3 }).withMessage('Username must be at least 3 characters'),
    body('email')
      .trim()
      .notEmpty().withMessage('Email is required')
      .isEmail().withMessage('Please enter a valid email'),
    body('password')
      .notEmpty().withMessage('Password is required')
      .isLength({ min: 6 }).withMessage('Password must be at least 6 characters'),
    body('confirmPassword').custom((value, { req }) => {
      if (value !== req.body.password) {
        throw new Error('Passwords do not match');
      }
      return true;
    }),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('auth/register', { errors: errors.array(), old: req.body });
    }
    try {
      const existing = await User.findOne({
        $or: [{ email: req.body.email.toLowerCase() }, { username: req.body.username }],
      });
      if (existing) {
        return res.render('auth/register', {
          errors: [{ msg: 'Email or username already taken' }],
          old: req.body,
        });
      }
      const hashed = await bcrypt.hash(req.body.password, 10);
      await User.create({
        username: req.body.username,
        email: req.body.email,
        password: hashed,
      });
      res.redirect('/auth/login');
    } catch (err) {
      console.error(err);
      res.render('auth/register', {
        errors: [{ msg: 'Something went wrong, please try again' }],
        old: req.body,
      });
    }
  }
);

// Task 9 - GET /auth/login
router.get('/login', (req, res) => {
  if (req.session.userId) return res.redirect('/movies');
  res.render('auth/login', { errors: [], old: {} });
});

// Task 9 - POST /auth/login with validation
router.post(
  '/login',
  [
    body('email').trim().notEmpty().withMessage('Email is required').isEmail().withMessage('Enter a valid email'),
    body('password').notEmpty().withMessage('Password is required'),
  ],
  async (req, res) => {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.render('auth/login', { errors: errors.array(), old: req.body });
    }
    try {
      const user = await User.findOne({ email: req.body.email.toLowerCase() });
      if (!user) {
        return res.render('auth/login', {
          errors: [{ msg: 'Invalid email or password' }],
          old: req.body,
        });
      }
      const match = await bcrypt.compare(req.body.password, user.password);
      if (!match) {
        return res.render('auth/login', {
          errors: [{ msg: 'Invalid email or password' }],
          old: req.body,
        });
      }
      req.session.userId = user._id.toString();
      req.session.username = user.username;
      res.redirect('/movies');
    } catch (err) {
      console.error(err);
      res.render('auth/login', {
        errors: [{ msg: 'Something went wrong, please try again' }],
        old: req.body,
      });
    }
  }
);

// Task 10 - GET /auth/logout
router.get('/logout', (req, res) => {
  req.session.destroy((err) => {
    if (err) console.error(err);
    res.redirect('/');
  });
});

module.exports = router;
