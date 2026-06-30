// routes/posts.js
// Post CRUD, feed, likes, comments routes

const express = require('express');
const router = express.Router();
const { body } = require('express-validator');
const auth = require('../middleware/auth');
const validate = require('../middleware/validate');
const { uploadPost } = require('../config/cloudinary');
const {
  createPost, getFeed, getAllPosts, getUserPosts,
  updatePost, deletePost, toggleLike, addComment, deleteComment,
} = require('../controllers/postController');

// ========== ROUTES ==========

// POST /api/posts - Naya post banao
router.post(
  '/',
  auth,
  uploadPost.single('image'), // Optional image upload
  createPost
);

// GET /api/posts/feed - Sirf following ke posts
router.get('/feed', auth, getFeed);

// GET /api/posts/explore - Sab ke posts
router.get('/explore', auth, getAllPosts);

// GET /api/posts/user/:userId - Kisi ek user ke posts
router.get('/user/:userId', auth, getUserPosts);

// PUT /api/posts/:postId - Post edit karo
router.put(
  '/:postId',
  auth,
  [body('text').optional().trim().notEmpty().withMessage('Text khali nahi ho sakta.')],
  validate,
  updatePost
);

// DELETE /api/posts/:postId - Post delete karo
router.delete('/:postId', auth, deletePost);

// POST /api/posts/:postId/like - Like/Unlike toggle
router.post('/:postId/like', auth, toggleLike);

// POST /api/posts/:postId/comments - Comment daalo
router.post(
  '/:postId/comments',
  auth,
  [body('text').trim().notEmpty().withMessage('Comment khali nahi ho sakta.')],
  validate,
  addComment
);

// DELETE /api/posts/:postId/comments/:commentId - Comment delete karo
router.delete('/:postId/comments/:commentId', auth, deleteComment);

module.exports = router;
