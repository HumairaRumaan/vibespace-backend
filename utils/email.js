// utils/email.js
// Email bhejne ka utility - password reset OTP ke liye

const nodemailer = require('nodemailer');

// Gmail transporter setup
const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: process.env.EMAIL_USER,
    pass: process.env.EMAIL_PASS, // Gmail App Password (normal password nahi)
  },
});

// OTP email bhejo
const sendOTPEmail = async (email, otp) => {
  const mailOptions = {
    from: `"VibeSpace" <${process.env.EMAIL_USER}>`,
    to: email,
    subject: '🔐 VibeSpace - Password Reset OTP',
    html: `
      <div style="font-family: Arial, sans-serif; max-width: 500px; margin: 0 auto; background: #0f0f0f; color: white; padding: 30px; border-radius: 12px;">
        <h1 style="text-align: center; background: linear-gradient(90deg, #8B5CF6, #EC4899); -webkit-background-clip: text; -webkit-text-fill-color: transparent;">
          VibeSpace ✨
        </h1>
        <h2 style="text-align: center;">Password Reset OTP</h2>
        <p style="color: #9ca3af;">Tumne password reset request ki hai. Neeche diya hua OTP use karo:</p>
        
        <div style="background: rgba(139,92,246,0.2); border: 2px solid #8B5CF6; border-radius: 12px; padding: 20px; text-align: center; margin: 20px 0;">
          <h1 style="font-size: 48px; letter-spacing: 12px; color: #a78bfa; margin: 0;">${otp}</h1>
        </div>
        
        <p style="color: #9ca3af;">⏰ Ye OTP <strong style="color: white;">10 minutes</strong> me expire ho jayega.</p>
        <p style="color: #9ca3af;">Agar tumne request nahi ki toh is email ko ignore karo.</p>
        
        <hr style="border-color: rgba(255,255,255,0.1); margin: 20px 0;">
        <p style="color: #6b7280; font-size: 12px; text-align: center;">VibeSpace - Your Digital Universe</p>
      </div>
    `,
  };

  await transporter.sendMail(mailOptions);
};

module.exports = { sendOTPEmail };
