// models/User.js
// User ka MongoDB Schema - sari fields yahan define hain

const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema(
  {
    // Basic Info
    name: {
      type: String,
      required: [true, 'Name required hai'],
      trim: true,
      maxlength: [50, 'Name 50 characters se zyada nahi ho sakta'],
    },
    username: {
      type: String,
      required: [true, 'Username required hai'],
      unique: true,
      trim: true,
      lowercase: true,
      minlength: [3, 'Username kam se kam 3 characters ka hona chahiye'],
      maxlength: [30, 'Username 30 characters se zyada nahi ho sakta'],
      match: [/^[a-zA-Z0-9_]+$/, 'Username me sirf letters, numbers aur underscore allowed hai'],
    },
    email: {
      type: String,
      required: [true, 'Email required hai'],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, 'Valid email daalo'],
    },
    password: {
      type: String,
      required: [true, 'Password required hai'],
      minlength: [6, 'Password kam se kam 6 characters ka hona chahiye'],
    },

    // Profile
    bio: {
      type: String,
      default: '',
      maxlength: [200, 'Bio 200 characters se zyada nahi ho sakti'],
    },
    avatar: {
      type: String,
      default: '', // Default avatar frontend pe show karega
    },

    // Social
    followers: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],
    following: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }],

    // Password Reset
    resetOTP: { type: String },
    resetOTPExpiry: { type: Date },
  },
  {
    timestamps: true, // createdAt, updatedAt auto add hoga
  }
);

// Virtual field: follower count
UserSchema.virtual('followerCount').get(function () {
  return this.followers.length;
});

// Virtual field: following count
UserSchema.virtual('followingCount').get(function () {
  return this.following.length;
});

module.exports = mongoose.model('User', UserSchema);
