// controllers/authController.js
// Signup, Login, Password Reset ka logic

const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const { sendOTPEmail } = require('../utils/email');

// ==================== SIGNUP ====================
const signup = async (req, res) => {
  try {
    const { name, email, password } = req.body;

    // User pehle se exist karta hai?
    const existingUser = await User.findOne({ email: email.toLowerCase() });
    if (existingUser) {
      return res.status(400).json({ success: false, message: 'Ye email already use ho rahi hai.' });
    }

    // Username auto-generate karo email se (unique banana)
    let username = email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_');
    
    // Agar username already exist kare toh number add karo
    let usernameExists = await User.findOne({ username });
    let counter = 1;
    while (usernameExists) {
      username = `${email.split('@')[0].toLowerCase().replace(/[^a-z0-9_]/g, '_')}${counter}`;
      usernameExists = await User.findOne({ username });
      counter++;
    }

    // Password hash karo (10 rounds = good balance of security & speed)
    const hashedPassword = await bcrypt.hash(password, 10);

    // Naya user banao
    const newUser = new User({
      name: name.trim(),
      username,
      email: email.toLowerCase(),
      password: hashedPassword,
    });

    await newUser.save();

    // Token bhi bana do - user directly feed pe ja sake
    const token = jwt.sign({ userId: newUser._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.status(201).json({
      success: true,
      message: 'Account ban gaya! 🎉',
      token,
      user: {
        id: newUser._id,
        name: newUser.name,
        username: newUser.username,
        email: newUser.email,
        avatar: newUser.avatar,
      },
    });
  } catch (error) {
    // Mongoose duplicate key error
    if (error.code === 11000) {
      const field = Object.keys(error.keyValue)[0];
      return res.status(400).json({ success: false, message: `${field} already exist karta hai.` });
    }
    res.status(500).json({ success: false, message: 'Server error. Baad me try karo.' });
  }
};

// ==================== LOGIN ====================
const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    // User dhundho (case-insensitive)
    const user = await User.findOne({ email: email.toLowerCase() });
    if (!user) {
      // Security: exact reason mat batao kisi ko
      return res.status(400).json({ success: false, message: 'Email ya password galat hai.' });
    }

    // Password check karo
    const isMatch = await bcrypt.compare(password, user.password);
    if (!isMatch) {
      return res.status(400).json({ success: false, message: 'Email ya password galat hai.' });
    }

    // JWT token banao
    const token = jwt.sign({ userId: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });

    res.json({
      success: true,
      message: 'Login successful! 🎉',
      token,
      user: {
        id: user._id,
        name: user.name,
        username: user.username,
        email: user.email,
        avatar: user.avatar,
        bio: user.bio,
      },
    });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error. Baad me try karo.' });
  }
};

// ==================== FORGOT PASSWORD - SEND OTP ====================
const forgotPassword = async (req, res) => {
  try {
    const { email } = req.body;

    const user = await User.findOne({ email: email.toLowerCase() });
    // Security: user exist na kare toh bhi success bolte hain (email enumeration prevent)
    if (!user) {
      return res.json({ success: true, message: 'Agar account exist karta hai toh OTP bhej diya hai.' });
    }

    // 6-digit OTP generate karo
    const otp = Math.floor(100000 + Math.random() * 900000).toString();
    const otpExpiry = new Date(Date.now() + 10 * 60 * 1000); // 10 minutes

    // OTP save karo (plain text nahi, simple hash)
    const hashedOTP = await bcrypt.hash(otp, 10);
    user.resetOTP = hashedOTP;
    user.resetOTPExpiry = otpExpiry;
    await user.save();

    // Email bhejo
    await sendOTPEmail(email, otp);

    res.json({ success: true, message: 'OTP bhej diya! Email check karo. (10 min valid)' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'OTP bhejne me error aayi. Baad me try karo.' });
  }
};

// ==================== RESET PASSWORD WITH OTP ====================
const resetPassword = async (req, res) => {
  try {
    const { email, otp, newPassword } = req.body;

    const user = await User.findOne({
      email: email.toLowerCase(),
      resetOTPExpiry: { $gt: Date.now() }, // Expire nahi hua ho
    });

    if (!user || !user.resetOTP) {
      return res.status(400).json({ success: false, message: 'OTP invalid ya expire ho gaya.' });
    }

    // OTP verify karo
    const isOTPValid = await bcrypt.compare(otp, user.resetOTP);
    if (!isOTPValid) {
      return res.status(400).json({ success: false, message: 'Galat OTP.' });
    }

    // Naya password set karo
    user.password = await bcrypt.hash(newPassword, 10);
    user.resetOTP = undefined; // OTP delete karo
    user.resetOTPExpiry = undefined;
    await user.save();

    res.json({ success: true, message: 'Password reset ho gaya! Ab login karo.' });
  } catch (error) {
    res.status(500).json({ success: false, message: 'Server error.' });
  }
};

module.exports = { signup, login, forgotPassword, resetPassword };
