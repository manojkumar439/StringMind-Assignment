import express, { RequestHandler } from 'express';
import bcrypt from 'bcryptjs';
import jwt from 'jsonwebtoken';
import User from '../models/User';
import { validateEmail, validatePassword, sanitizeString } from '../utils/validation';

const router = express.Router();

// Register a new user
router.post('/register', (async (req, res, next) => {
  try {
    const { email, password, firstName, lastName, companyName, companySize, role } = req.body;

    // Validation
    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    const passwordValidation = validatePassword(password);
    if (!passwordValidation.isValid) {
      return res.status(400).json({ error: 'Invalid password', errors: passwordValidation.errors });
    }

    // Sanitize inputs
    const sanitizedData = {
      email: sanitizeString(email),
      firstName: sanitizeString(firstName),
      lastName: sanitizeString(lastName),
      companyName: sanitizeString(companyName),
      companySize,
      role
    };

    // Check if user already exists
    const existingUser = await User.findOne({ email: sanitizedData.email });
    if (existingUser) {
      return res.status(400).json({ error: 'User already exists with this email' });
    }

    // Create new user
    const user = new User({
      ...sanitizedData,
      password
    });

    await user.save();

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    res.status(201).json({
      message: 'User registered successfully',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        companyName: user.companyName,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    console.error('Registration error:', error);
    return next(error);
  }
}) as RequestHandler);

// Login user
router.post('/login', (async (req, res, next) => {
  try {
    const { email, password } = req.body;

    // Validation
    if (!email || !password) {
      return res.status(400).json({ error: 'Email and password are required' });
    }

    if (!validateEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    // Find user
    const user = await User.findOne({ email: sanitizeString(email) });
    if (!user) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Check password
    const isPasswordValid = await user.comparePassword(password);
    if (!isPasswordValid) {
      return res.status(400).json({ error: 'Invalid credentials' });
    }

    // Generate JWT token
    const token = jwt.sign(
      { userId: user._id },
      process.env.JWT_SECRET!,
      { expiresIn: '7d' }
    );

    res.json({
      message: 'Login successful',
      token,
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        companyName: user.companyName,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    console.error('Login error:', error);
    return next(error);
  }
}) as RequestHandler);

// Get current user profile
router.get('/profile', (async (req, res, next) => {
  try {
    const authHeader = req.header('Authorization');
    const token = authHeader && authHeader.split(' ')[1];

    if (!token) {
      return res.status(401).json({ error: 'Access denied. No token provided.' });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET!) as { userId: string };
    const user = await User.findById(decoded.userId).select('-password');

    if (!user) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({
      user: {
        id: user._id,
        email: user.email,
        firstName: user.firstName,
        lastName: user.lastName,
        companyName: user.companyName,
        companySize: user.companySize,
        role: user.role,
        isVerified: user.isVerified
      }
    });
  } catch (error) {
    console.error('Profile error:', error);
    return next(error);
  }
}) as RequestHandler);

// Forgot password - request a password reset
router.post('/forgot', (async (req, res, next) => {
  try {
    const { email } = req.body;
    if (!email || !validateEmail(email)) {
      return res.status(400).json({ error: 'Please provide a valid email address' });
    }

    const user = await User.findOne({ email: sanitizeString(email) });
    if (!user) {
      // Don't reveal whether the email exists - respond with 200
      return res.json({ message: 'If a user with that email exists, a reset link has been sent' });
    }

    const crypto = await import('crypto');
    const resetToken = crypto.randomBytes(32).toString('hex');

    user.passwordResetToken = resetToken;
    user.passwordResetExpires = new Date(Date.now() + 3600000); // 1 hour
    await user.save();

    // In production, you'd send an email with the reset link containing the token
    console.log(`Password reset requested for ${user.email}, token=${resetToken}`);

    res.json({ message: 'If a user with that email exists, a reset link has been sent' });
  } catch (error) {
    console.error('Forgot password error:', error);
    return next(error);
  }
}) as RequestHandler);

// Reset password using token
router.post('/reset', (async (req, res, next) => {
  try {
    const { token, newPassword } = req.body;
    if (!token || !newPassword) {
      return res.status(400).json({ error: 'Token and new password are required' });
    }

    const user = await User.findOne({ passwordResetToken: token, passwordResetExpires: { $gt: new Date() } });
    if (!user) {
      return res.status(400).json({ error: 'Invalid or expired token' });
    }

    const passwordValidation = validatePassword(newPassword);
    if (!passwordValidation.isValid) {
      return res.status(400).json({ error: 'Invalid password', errors: passwordValidation.errors });
    }

    user.password = newPassword;
    user.passwordResetToken = undefined as any;
    user.passwordResetExpires = undefined as any;
    await user.save();

    res.json({ message: 'Password has been reset successfully' });
  } catch (error) {
    console.error('Reset password error:', error);
    return next(error);
  }
}) as RequestHandler);

export default router;