// routes/auth.js
// Authentication routes - signup, login, password reset

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const validate = require('../middleware/validate');
const { signup, login, forgotPassword, resetPassword } = require('../controllers/authController');

// ========== VALIDATION RULES ==========

const signupValidation = [
  body('name')
    .trim()
    .notEmpty().withMessage('Name required hai.')
    .isLength({ max: 50 }).withMessage('Name 50 characters se zyada nahi ho sakta.'),
  body('email')
    .trim()
    .notEmpty().withMessage('Email required hai.')
    .isEmail().withMessage('Valid email daalo.')
    .normalizeEmail(),
  body('password')
    .notEmpty().withMessage('Password required hai.')
    .isLength({ min: 6 }).withMessage('Password kam se kam 6 characters ka hona chahiye.'),
];

const loginValidation = [
  body('email').trim().notEmpty().withMessage('Email required hai.').isEmail().withMessage('Valid email daalo.'),
  body('password').notEmpty().withMessage('Password required hai.'),
];

const forgotPasswordValidation = [
  body('email').trim().notEmpty().withMessage('Email required hai.').isEmail().withMessage('Valid email daalo.'),
];

const resetPasswordValidation = [
  body('email').trim().isEmail().withMessage('Valid email daalo.'),
  body('otp').notEmpty().withMessage('OTP required hai.').isLength({ min: 6, max: 6 }).withMessage('OTP 6 digits ka hota hai.'),
  body('newPassword').isLength({ min: 6 }).withMessage('Naya password kam se kam 6 characters ka hona chahiye.'),
];

// ========== ROUTES ==========

// POST /api/auth/signup
router.post('/signup', signupValidation, validate, signup);

// POST /api/auth/login
router.post('/login', loginValidation, validate, login);

// POST /api/auth/forgot-password
router.post('/forgot-password', forgotPasswordValidation, validate, forgotPassword);

// POST /api/auth/reset-password
router.post('/reset-password', resetPasswordValidation, validate, resetPassword);

module.exports = router;
