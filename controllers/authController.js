const UserModel = require('../models/userModel');
const { hashPassword, verifyPassword, signToken } = require('../services/adminAuthService');

function formatUserResponse(user) {
  return {
    id: user.id,
    fullName: user.full_name,
    firmName: user.firm_name,
    email: user.email,
    role: user.role,
    status: user.status
  };
}

const AuthController = {
  async register(req, res, next) {
    try {
      const { full_name, firm_name, email, password } = req.body;
      if (String(password).length < 6) {
        return res.status(400).json({
          success: false,
          message: 'Password must be at least 6 characters.'
        });
      }

      const existing = await UserModel.findByEmail(email);
      if (existing) {
        return res.status(409).json({
          success: false,
          message: 'An account with this work email already exists.'
        });
      }

      const password_hash = hashPassword(password);
      const user = await UserModel.create({
        full_name: String(full_name).trim(),
        firm_name: firm_name ? String(firm_name).trim() : 'ABC Consultants',
        email: String(email).trim(),
        password_hash
      });

      const token = signToken({ id: user.id, email: user.email, role: user.role });
      return res.status(201).json({
        success: true,
        data: {
          token,
          user: formatUserResponse(user)
        }
      });
    } catch (err) {
      return next(err);
    }
  },

  async login(req, res, next) {
    try {
      const { email, password } = req.body;
      const user = await UserModel.findByEmail(String(email).trim());

      if (!user || !verifyPassword(password, user.password_hash)) {
        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      if (user.status !== 'Active') {
        return res.status(403).json({
          success: false,
          message: 'Your account is currently inactive.'
        });
      }

      await UserModel.touchLastLogin(user.id);
      const token = signToken({ id: user.id, email: user.email, role: user.role });

      return res.json({
        success: true,
        data: {
          token,
          user: formatUserResponse(user)
        }
      });
    } catch (err) {
      return next(err);
    }
  },

  async me(req, res) {
    return res.json({
      success: true,
      data: {
        user: formatUserResponse(req.user)
      }
    });
  }
};

module.exports = AuthController;
