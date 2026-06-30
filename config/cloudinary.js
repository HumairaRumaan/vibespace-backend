// config/cloudinary.js
// Cloudinary setup - images yahan upload hongi

const cloudinary = require('cloudinary').v2;
const { CloudinaryStorage } = require('multer-storage-cloudinary');
const multer = require('multer');

// Cloudinary credentials .env se
cloudinary.config({
  cloud_name: process.env.CLOUDINARY_CLOUD_NAME,
  api_key: process.env.CLOUDINARY_API_KEY,
  api_secret: process.env.CLOUDINARY_API_SECRET,
});

// Profile pictures ke liye storage
const avatarStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'vibespace/avatars',       // Cloudinary me folder
    allowed_formats: ['jpg', 'png', 'jpeg', 'webp'],
    transformation: [{ width: 400, height: 400, crop: 'fill' }], // Square crop
  },
});

// Post images ke liye storage
const postStorage = new CloudinaryStorage({
  cloudinary,
  params: {
    folder: 'vibespace/posts',
    allowed_formats: ['jpg', 'png', 'jpeg', 'webp', 'gif'],
    transformation: [{ width: 1080, crop: 'limit' }], // Max width 1080px
  },
});

// Multer instances
const uploadAvatar = multer({
  storage: avatarStorage,
  limits: { fileSize: 5 * 1024 * 1024 }, // 5MB limit
});

const uploadPost = multer({
  storage: postStorage,
  limits: { fileSize: 10 * 1024 * 1024 }, // 10MB limit
});

module.exports = { cloudinary, uploadAvatar, uploadPost };
