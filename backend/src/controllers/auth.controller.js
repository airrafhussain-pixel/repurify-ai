const jwt         = require('jsonwebtoken');
const User        = require('../models/User.model');
const { sendSuccess, sendCreated, sendError, sendBadRequest, sendUnauthorized } = require('../utils/apiResponse');

/* ── Helper: sign JWT ─────────────────────────────────────────────────────── */
function signToken(userId, email) {
  return jwt.sign(
    { id: userId, email },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );
}

/* ── Helper: strip sensitive fields before sending user object ────────────── */
function sanitizeUser(user) {
  return {
    id:        user._id,
    name:      user.name,
    email:     user.email,
    plan:      user.plan,
    usage:     user.usage,
    createdAt: user.createdAt,
  };
}

/* ─────────────────────────────────────────────────────────────────────────────
   POST /api/auth/register
   Body: { name, email, password }
───────────────────────────────────────────────────────────────────────────── */
async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;

    // Basic presence check — detailed validation is in the route middleware
    if (!name || !email || !password) {
      return sendBadRequest(res, 'Name, email, and password are required');
    }

    // Check for existing account
    const existing = await User.findOne({ email: email.toLowerCase() });
    if (existing) {
      return sendBadRequest(res, 'An account with this email already exists');
    }

    const user  = await User.create({ name: name.trim(), email, password });
    const token = signToken(user._id, user.email);

    return sendCreated(res, {
      message: 'Account created successfully',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   POST /api/auth/login
   Body: { email, password }
───────────────────────────────────────────────────────────────────────────── */
async function login(req, res, next) {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return sendBadRequest(res, 'Email and password are required');
    }

    // Must explicitly select password — it's excluded by default in the schema
    const user = await User.findOne({ email: email.toLowerCase() }).select('+password');
    if (!user) {
      // Keep error message generic — don't reveal whether email exists
      return sendUnauthorized(res, 'Invalid email or password');
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return sendUnauthorized(res, 'Invalid email or password');
    }

    const token = signToken(user._id, user.email);

    return sendSuccess(res, {
      message: 'Login successful',
      token,
      user: sanitizeUser(user),
    });
  } catch (err) {
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   POST /api/auth/logout
   Stateless JWT — just acknowledge. Client discards the token.
───────────────────────────────────────────────────────────────────────────── */
async function logout(_req, res) {
  return sendSuccess(res, { message: 'Logged out successfully' });
}

/* ─────────────────────────────────────────────────────────────────────────────
   GET /api/auth/me
   Protected — requires valid JWT
───────────────────────────────────────────────────────────────────────────── */
async function getMe(req, res, next) {
  try {
    const user = await User.findById(req.user.id);
    if (!user) return sendUnauthorized(res, 'User no longer exists');

    // Check and reset monthly usage if new month
    user.checkAndResetUsage();
    await user.save();

    return sendSuccess(res, { user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

/* ─────────────────────────────────────────────────────────────────────────────
   PATCH /api/auth/me
   Protected — update name or password
───────────────────────────────────────────────────────────────────────────── */
async function updateMe(req, res, next) {
  try {
    const { name, currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user.id).select('+password');
    if (!user) return sendUnauthorized(res, 'User not found');

    // Update name
    if (name && name.trim()) {
      user.name = name.trim();
    }

    // Update password
    if (newPassword) {
      if (!currentPassword) {
        return sendBadRequest(res, 'Current password is required to set a new one');
      }
      const isMatch = await user.comparePassword(currentPassword);
      if (!isMatch) {
        return sendBadRequest(res, 'Current password is incorrect');
      }
      if (newPassword.length < 8) {
        return sendBadRequest(res, 'New password must be at least 8 characters');
      }
      user.password = newPassword; // pre-save hook will hash it
    }

    await user.save();
    return sendSuccess(res, { message: 'Profile updated', user: sanitizeUser(user) });
  } catch (err) {
    next(err);
  }
}

module.exports = { register, login, logout, getMe, updateMe };
