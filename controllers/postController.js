// controllers/postController.js
// Post banao, feed dekho, like/unlike, comment, edit/delete

const Post = require('../models/Post');
const User = require('../models/User');

// ==================== POST BANAO ====================
const createPost = async (req, res) => {
  try {
    const { text } = req.body;
    const imageUrl = req.file ? req.file.path : null; // Cloudinary URL

    if (!text && !imageUrl) {
      return res.status(400).json({ success: false, message: 'Post me text ya image chahiye.' });
    }

    const post = new Post({
      author: req.userId,
      text: text?.trim() || '',
      image: imageUrl,
    });

    await post.save();

    // Author ka data bhi populate karo response me
    await post.populate('author', 'name username avatar');

    res.status(201).json({ success: true, message: 'Post ho gaya! 🚀', post });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Post nahi ho paya. Baad me try karo.' });
  }
};

// ==================== FEED - SIRF FOLLOWING KE POSTS ====================
const getFeed = async (req, res) => {
  try {
    const currentUser = await User.findById(req.userId);
    
    // Apne following list + apni khud ki posts
    const feedUsers = [...currentUser.following, req.userId];

    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const posts = await Post.find({ author: { $in: feedUsers } })
      .populate('author', 'name username avatar')
      .populate('comments.user', 'name username avatar')
      .sort({ createdAt: -1 }) // Naya pehle
      .skip(skip)
      .limit(limit);

    const totalPosts = await Post.countDocuments({ author: { $in: feedUsers } });

    res.json({
      success: true,
      posts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalPosts / limit),
        hasMore: page < Math.ceil(totalPosts / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Feed load nahi huyi.' });
  }
};

// ==================== SABKI POSTS (EXPLORE) ====================
const getAllPosts = async (req, res) => {
  try {
    const page = parseInt(req.query.page) || 1;
    const limit = 10;
    const skip = (page - 1) * limit;

    const posts = await Post.find()
      .populate('author', 'name username avatar')
      .populate('comments.user', 'name username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPosts = await Post.countDocuments();

    res.json({
      success: true,
      posts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalPosts / limit),
        hasMore: page < Math.ceil(totalPosts / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Posts load nahi huye.' });
  }
};

// ==================== KISI KI SAARI POSTS ====================
const getUserPosts = async (req, res) => {
  try {
    const { userId } = req.params;
    const page = parseInt(req.query.page) || 1;
    const limit = 9; // Profile grid ke liye
    const skip = (page - 1) * limit;

    const posts = await Post.find({ author: userId })
      .populate('author', 'name username avatar')
      .sort({ createdAt: -1 })
      .skip(skip)
      .limit(limit);

    const totalPosts = await Post.countDocuments({ author: userId });

    res.json({
      success: true,
      posts,
      pagination: {
        currentPage: page,
        totalPages: Math.ceil(totalPosts / limit),
        hasMore: page < Math.ceil(totalPosts / limit),
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Posts load nahi huye.' });
  }
};

// ==================== POST EDIT KARO ====================
const updatePost = async (req, res) => {
  try {
    const { postId } = req.params;
    const { text } = req.body;

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ success: false, message: 'Post nahi mili.' });

    // Sirf apni post edit kar sako
    if (post.author.toString() !== req.userId.toString()) {
      return res.status(403).json({ success: false, message: 'Ye tumhari post nahi hai.' });
    }

    if (text) post.text = text.trim();
    await post.save();
    await post.populate('author', 'name username avatar');

    res.json({ success: true, message: 'Post update ho gaya!', post });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Post update nahi hua.' });
  }
};

// ==================== POST DELETE KARO ====================
const deletePost = async (req, res) => {
  try {
    const { postId } = req.params;

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ success: false, message: 'Post nahi mili.' });

    // Sirf apni post delete kar sako
    if (post.author.toString() !== req.userId.toString()) {
      return res.status(403).json({ success: false, message: 'Ye tumhari post nahi hai.' });
    }

    await Post.findByIdAndDelete(postId);

    res.json({ success: true, message: 'Post delete ho gaya.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Post delete nahi hua.' });
  }
};

// ==================== LIKE / UNLIKE ====================
const toggleLike = async (req, res) => {
  try {
    const { postId } = req.params;

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ success: false, message: 'Post nahi mili.' });

    const isLiked = post.likes.includes(req.userId);

    if (isLiked) {
      // UNLIKE
      await Post.findByIdAndUpdate(postId, { $pull: { likes: req.userId } });
      res.json({ success: true, message: 'Unlike kar diya.', liked: false, likeCount: post.likes.length - 1 });
    } else {
      // LIKE
      await Post.findByIdAndUpdate(postId, { $addToSet: { likes: req.userId } });
      res.json({ success: true, message: 'Like kar diya! ❤️', liked: true, likeCount: post.likes.length + 1 });
    }
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

// ==================== COMMENT DAALO ====================
const addComment = async (req, res) => {
  try {
    const { postId } = req.params;
    const { text } = req.body;

    if (!text?.trim()) {
      return res.status(400).json({ success: false, message: 'Comment khali nahi ho sakta.' });
    }

    const post = await Post.findByIdAndUpdate(
      postId,
      { $push: { comments: { user: req.userId, text: text.trim() } } },
      { new: true }
    ).populate('comments.user', 'name username avatar');

    if (!post) return res.status(404).json({ success: false, message: 'Post nahi mili.' });

    // Sirf naya comment return karo
    const newComment = post.comments[post.comments.length - 1];

    res.status(201).json({
      success: true,
      message: 'Comment add ho gaya!',
      comment: newComment,
      commentCount: post.comments.length,
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Comment nahi aaya.' });
  }
};

// ==================== COMMENT DELETE KARO ====================
const deleteComment = async (req, res) => {
  try {
    const { postId, commentId } = req.params;

    const post = await Post.findById(postId);
    if (!post) return res.status(404).json({ success: false, message: 'Post nahi mili.' });

    // Comment dhundho
    const comment = post.comments.id(commentId);
    if (!comment) return res.status(404).json({ success: false, message: 'Comment nahi mila.' });

    // Sirf apna comment delete kar sako
    if (comment.user.toString() !== req.userId.toString()) {
      return res.status(403).json({ success: false, message: 'Ye tumhara comment nahi hai.' });
    }

    await Post.findByIdAndUpdate(postId, { $pull: { comments: { _id: commentId } } });

    res.json({ success: true, message: 'Comment delete ho gaya.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Comment delete nahi hua.' });
  }
};

module.exports = {
  createPost, getFeed, getAllPosts, getUserPosts,
  updatePost, deletePost, toggleLike, addComment, deleteComment,
};
