// controllers/userController.js
// Profile dekho, edit karo, follow/unfollow, search

const User = require('../models/User');
const Post = require('../models/Post');
const { cloudinary } = require('../config/cloudinary');

// ==================== APNA PROFILE DEKHO ====================
const getMyProfile = async (req, res) => {
  try {
    const user = await User.findById(req.userId)
      .select('-password -resetOTP -resetOTPExpiry')
      .populate('followers', 'name username avatar')
      .populate('following', 'name username avatar');

    if (!user) return res.status(404).json({ success: false, message: 'User nahi mila.' });

    // User ki posts bhi count karo
    const postCount = await Post.countDocuments({ author: req.userId });

    res.json({ success: true, user: { ...user.toObject(), postCount } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ==================== KISI KA BHI PROFILE DEKHO ====================
const getUserProfile = async (req, res) => {
  try {
    const { username } = req.params;

    const user = await User.findOne({ username })
      .select('-password -resetOTP -resetOTPExpiry -email')
      .populate('followers', 'name username avatar')
      .populate('following', 'name username avatar');

    if (!user) return res.status(404).json({ success: false, message: 'User nahi mila.' });

    const postCount = await Post.countDocuments({ author: user._id });

    // Kya logged-in user ne is user ko follow kiya hua hai?
    const isFollowing = user.followers.some(
      (f) => f._id.toString() === req.userId.toString()
    );

    res.json({ success: true, user: { ...user.toObject(), postCount, isFollowing } });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ==================== PROFILE EDIT KARO ====================
const updateProfile = async (req, res) => {
  try {
    const { name, bio, username } = req.body;

    // Agar username change kar raha hai toh check karo duplicate toh nahi
    if (username) {
      const existing = await User.findOne({
        username: username.toLowerCase(),
        _id: { $ne: req.userId }, // Apne aap ko exclude karo
      });
      if (existing) {
        return res.status(400).json({ success: false, message: 'Ye username already le liya gaya hai.' });
      }
    }

    const updateData = {};
    if (name) updateData.name = name.trim();
    if (bio !== undefined) updateData.bio = bio.trim();
    if (username) updateData.username = username.toLowerCase();

    // Agar avatar upload hua hai (Cloudinary URL)
    if (req.file) {
      updateData.avatar = req.file.path; // Cloudinary URL
    }

    const updatedUser = await User.findByIdAndUpdate(req.userId, updateData, { new: true })
      .select('-password -resetOTP -resetOTPExpiry');

    res.json({ success: true, message: 'Profile update ho gaya!', user: updatedUser });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ==================== FOLLOW / UNFOLLOW ====================
const toggleFollow = async (req, res) => {
  try {
    const targetUserId = req.params.userId;

    // Apne aap ko follow nahi kar sakte
    if (targetUserId === req.userId.toString()) {
      return res.status(400).json({ success: false, message: 'Apne aap ko follow nahi kar sakte 😅' });
    }

    const targetUser = await User.findById(targetUserId);
    if (!targetUser) return res.status(404).json({ success: false, message: 'User nahi mila.' });

    const currentUser = await User.findById(req.userId);
    const isFollowing = currentUser.following.includes(targetUserId);

    if (isFollowing) {
      // UNFOLLOW
      await User.findByIdAndUpdate(req.userId, { $pull: { following: targetUserId } });
      await User.findByIdAndUpdate(targetUserId, { $pull: { followers: req.userId } });
      res.json({ success: true, message: `${targetUser.name} ko unfollow kar diya.`, isFollowing: false });
    } else {
      // FOLLOW
      await User.findByIdAndUpdate(req.userId, { $addToSet: { following: targetUserId } });
      await User.findByIdAndUpdate(targetUserId, { $addToSet: { followers: req.userId } });
      res.json({ success: true, message: `${targetUser.name} ko follow kar liya! 🎉`, isFollowing: true });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ==================== USERS SEARCH KARO ====================
const searchUsers = async (req, res) => {
  try {
    const { q } = req.query;

    if (!q || q.trim().length < 2) {
      return res.status(400).json({ success: false, message: 'Kam se kam 2 characters type karo.' });
    }

    // Name ya username me search karo (case-insensitive regex)
    const users = await User.find({
      $or: [
        { name: { $regex: q.trim(), $options: 'i' } },
        { username: { $regex: q.trim(), $options: 'i' } },
      ],
      _id: { $ne: req.userId }, // Apne aap ko exclude karo
    })
      .select('name username avatar bio followers')
      .limit(20);

    res.json({ success: true, users });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { getMyProfile, getUserProfile, updateProfile, toggleFollow, searchUsers };
