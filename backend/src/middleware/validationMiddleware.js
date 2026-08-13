const {
  validateName,
  validateEmail,
  validatePassword,
  validateAddress,
  validateRating
} = require('../utils/validators');

const validateRegister = (req, res, next) => {
  const { name, email, password, address } = req.body;

  const nameError = validateName(name);
  if (nameError) return res.status(400).json({ success: false, message: nameError });

  const emailError = validateEmail(email);
  if (emailError) return res.status(400).json({ success: false, message: emailError });

  const passwordError = validatePassword(password);
  if (passwordError) return res.status(400).json({ success: false, message: passwordError });

  const addressError = validateAddress(address);
  if (addressError) return res.status(400).json({ success: false, message: addressError });

  next();
};

const validateLogin = (req, res, next) => {
  const { email, password } = req.body;

  const emailError = validateEmail(email);
  if (emailError) return res.status(400).json({ success: false, message: emailError });

  if (!password) {
    return res.status(400).json({ success: false, message: 'Password is required' });
  }

  next();
};

const validateChangePassword = (req, res, next) => {
  const { oldPassword, newPassword } = req.body;

  if (!oldPassword) {
    return res.status(400).json({ success: false, message: 'Current password is required' });
  }

  const passwordError = validatePassword(newPassword);
  if (passwordError) {
    return res.status(400).json({ success: false, message: `New password invalid: ${passwordError}` });
  }

  next();
};

const validateCreateUserByAdmin = (req, res, next) => {
  const { name, email, password, address, role } = req.body;

  const nameError = validateName(name);
  if (nameError) return res.status(400).json({ success: false, message: nameError });

  const emailError = validateEmail(email);
  if (emailError) return res.status(400).json({ success: false, message: emailError });

  const passwordError = validatePassword(password);
  if (passwordError) return res.status(400).json({ success: false, message: passwordError });

  const addressError = validateAddress(address);
  if (addressError) return res.status(400).json({ success: false, message: addressError });

  if (role && !['ADMIN', 'USER', 'STORE_OWNER'].includes(role)) {
    return res.status(400).json({ success: false, message: 'Invalid role specified' });
  }

  next();
};

const validateCreateStore = (req, res, next) => {
  const { name, email, address, ownerId } = req.body;

  if (!name || name.trim().length === 0) {
    return res.status(400).json({ success: false, message: 'Store name is required' });
  }

  const emailError = validateEmail(email);
  if (emailError) return res.status(400).json({ success: false, message: emailError });

  const addressError = validateAddress(address);
  if (addressError) return res.status(400).json({ success: false, message: addressError });

  if (!ownerId) {
    return res.status(400).json({ success: false, message: 'Store Owner ID is required' });
  }

  next();
};

const validateSubmitRating = (req, res, next) => {
  const { rating } = req.body;
  const ratingError = validateRating(rating);
  if (ratingError) {
    return res.status(400).json({ success: false, message: ratingError });
  }
  next();
};

module.exports = {
  validateRegister,
  validateLogin,
  validateChangePassword,
  validateCreateUserByAdmin,
  validateCreateStore,
  validateSubmitRating
};
