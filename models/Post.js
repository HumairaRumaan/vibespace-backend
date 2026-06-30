// models/Post.js
// Post ka MongoDB Schema

const mongoose = require('mongoose');

// Comment ka sub-schema
const CommentSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },
    text: {
      type: String,
      required: [true, 'Comment text required hai'],
      maxlength: [500, 'Comment 500 characters se zyada nahi ho sakti'],
      trim: true,
    },
  },
  { timestamps: true }
);

const PostSchema = new mongoose.Schema(
  {
    // Post kaun ne banaya
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true,
    },

    // Post content
    text: {
      type: String,
      maxlength: [2200, 'Post 2200 characters se zyada nahi ho sakti'],
      trim: true,
    },
    image: {
      type: String, // Cloudinary URL
      default: null,
    },

    // Social features
    likes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    comments: [CommentSchema],
  },
  {
    timestamps: true,
  }
);

// Validation: text ya image koi ek toh hona chahiye
PostSchema.pre('save', function (next) {
  if (!this.text && !this.image) {
    next(new Error('Post me text ya image koi ek toh chahiye'));
  } else {
    next();
  }
});

module.exports = mongoose.model('Post', PostSchema);
