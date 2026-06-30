// middleware/validate.js
// Input validation middleware - express-validator use karke

const { validationResult } = require('express-validator');

// Validation errors check karna
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    // Pehli error ka message return karo
    return res.status(400).json({
      success: false,
      message: errors.array()[0].msg,
      errors: errors.array(),
    });
  }
  next();
};

module.exports = validate;
