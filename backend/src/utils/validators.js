/**
 * Validation utilities for Roxiler Store Rating System
 * Rules:
 * - Name: Min 20, Max 60 characters
 * - Address: Max 400 characters
 * - Password: 8 to 16 characters, at least one uppercase letter, at least one special character
 * - Email: Standard email format
 * - Rating: Integer from 1 to 5
 */

function validateName(name) {
  if (!name || typeof name !== 'string') {
    return 'Name is required';
  }
  const trimmed = name.trim();
  if (trimmed.length < 20) {
    return 'Name must be at least 20 characters long';
  }
  if (trimmed.length > 60) {
    return 'Name cannot exceed 60 characters';
  }
  return null;
}

function validateEmail(email) {
  if (!email || typeof email !== 'string') {
    return 'Email is required';
  }
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  if (!emailRegex.test(email.trim())) {
    return 'Invalid email address format';
  }
  return null;
}

function validatePassword(password) {
  if (!password || typeof password !== 'string') {
    return 'Password is required';
  }
  if (password.length < 8 || password.length > 16) {
    return 'Password must be between 8 and 16 characters long';
  }
  const uppercaseRegex = /[A-Z]/;
  if (!uppercaseRegex.test(password)) {
    return 'Password must contain at least one uppercase letter';
  }
  // Special character regex covering standard symbols
  const specialCharRegex = /[!@#$%^&*()_+\-=\[\]{};':"\\|,.<>\/?]/;
  if (!specialCharRegex.test(password)) {
    return 'Password must contain at least one special character';
  }
  return null;
}

function validateAddress(address) {
  if (!address || typeof address !== 'string') {
    return 'Address is required';
  }
  const trimmed = address.trim();
  if (trimmed.length === 0) {
    return 'Address cannot be empty';
  }
  if (trimmed.length > 400) {
    return 'Address cannot exceed 400 characters';
  }
  return null;
}

function validateRating(rating) {
  if (rating === undefined || rating === null) {
    return 'Rating is required';
  }
  const num = Number(rating);
  if (!Number.isInteger(num) || num < 1 || num > 5) {
    return 'Rating must be an integer between 1 and 5';
  }
  return null;
}

module.exports = {
  validateName,
  validateEmail,
  validatePassword,
  validateAddress,
  validateRating
};
