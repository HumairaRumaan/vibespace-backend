// routes/users.js
// User profile, follow/unfollow, search routes

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { uploadAvatar } = require('../config/cloudinary');
const {
  getMyProfile, getUserProfile, updateProfile, toggleFollow, searchUsers,
} = require('../controllers/userController');

// ========== VALIDATION ==========

const updateProfileValidation = [
  body('name').optional().trim().notEmpty().withMessage('Name khali nahi ho sakta.').isLength({ max: 50 }),
  body('bio').optional().isLength({ max: 200 }).withMessage('Bio 200 characters se zyada nahi ho sakti.'),
  body('username')
    .optional()
    .trim()
    .isLength({ min: 3, max: 30 }).withMessage('Username 3-30 characters ka hona chahiye.')
    .matches(/^[a-zA-Z0-9_]+$/).withMessage('Username me sirf letters, numbers aur underscore allowed hai.'),
];

// ========== ROUTES ==========

// GET /api/users/me - Apna profile
router.get('/me', auth, getMyProfile);

// GET /api/users/search?q=xyz - Users search karo
router.get('/search', auth, searchUsers);

// GET /api/users/:username - Kisi ka bhi profile
router.get('/:username', auth, getUserProfile);

// PUT /api/users/me/update - Profile update karo
router.put(
  '/me/update',
  auth,
  uploadAvatar.single('avatar'), // Avatar upload (optional)
  updateProfileValidation,
  validate,
  updateProfile
);

// POST /api/users/:userId/follow - Follow/Unfollow toggle
router.post('/:userId/follow', auth, toggleFollow);

module.exports = router;
