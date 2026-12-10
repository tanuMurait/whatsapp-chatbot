const env = require('../config/env');
const AuthLogModel = require('../models/authLogModel');
const PasswordResetModel = require('../models/passwordResetModel');
const UserModel = require('../models/userModel');
const {
  generateResetCode,
  getPermissionsForRole,
  hashPassword,
  signToken,
  verifyPassword
} = require('../services/adminAuthService');

function formatUserResponse(user) {
  return {
    id: user.id,
    fullName: user.full_name,
    firmName: user.firm_name,
    email: user.email,
    role: user.role,
    status: user.status,
    lastLoginAt: user.last_login_at || null,
    createdAt: user.created_at || null,
    permissions: getPermissionsForRole(user.role)
  };
}

function getClientIp(req) {
  return req.headers['x-forwarded-for']?.split(',')[0]?.trim() || req.ip || null;
}

const AuthController = {
  async register(req, res, next) {
    try {
      const { full_name, firm_name, email, password, role } = req.body;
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

      // First registered account becomes Admin; subsequent self-registrations can be Admin or Executive
      const allUsers = await UserModel.findAll();
      const assignedRole =
        allUsers.length === 0 ? 'Admin' : role === 'Executive' ? 'Executive' : 'Admin';

      const password_hash = hashPassword(password);
      const user = await UserModel.create({
        full_name: String(full_name).trim(),
        firm_name: firm_name ? String(firm_name).trim() : 'ABC Consultants',
        email: String(email).trim(),
        password_hash,
        role: assignedRole
      });

      await AuthLogModel.create({
        actor_type: 'admin',
        actor_identifier: user.email,
        user_id: user.id,
        action: 'ADMIN_REGISTER',
        status: 'success',
        ip_address: getClientIp(req),
        details: `Registered ${user.role} account`
      }).catch(() => {});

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
      const trimmedEmail = String(email).trim();
      const user = await UserModel.findByEmail(trimmedEmail);

      if (!user || !verifyPassword(password, user.password_hash)) {
        await AuthLogModel.create({
          actor_type: 'admin',
          actor_identifier: trimmedEmail,
          user_id: user?.id || null,
          action: 'ADMIN_LOGIN',
          status: 'failed',
          ip_address: getClientIp(req),
          details: 'Invalid email or password'
        }).catch(() => {});

        return res.status(401).json({
          success: false,
          message: 'Invalid email or password.'
        });
      }

      if (user.status !== 'Active') {
        await AuthLogModel.create({
          actor_type: 'admin',
          actor_identifier: trimmedEmail,
          user_id: user.id,
          action: 'ADMIN_LOGIN',
          status: 'blocked',
          ip_address: getClientIp(req),
          details: 'Account inactive'
        }).catch(() => {});

        return res.status(403).json({
          success: false,
          message: 'Your account is currently inactive.'
        });
      }

      await UserModel.touchLastLogin(user.id);
      await AuthLogModel.create({
        actor_type: 'admin',
        actor_identifier: user.email,
        user_id: user.id,
        action: 'ADMIN_LOGIN',
        status: 'success',
        ip_address: getClientIp(req),
        details: `${user.role} signed in`
      }).catch(() => {});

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
  },

  async forgotPassword(req, res, next) {
    try {
      const trimmedEmail = String(req.body.email || '').trim().toLowerCase();
      const user = await UserModel.findByEmail(trimmedEmail);

      if (!user) {
        await AuthLogModel.create({
          actor_type: 'admin',
          actor_identifier: trimmedEmail,
          action: 'PASSWORD_RESET_REQUEST',
          status: 'failed',
          ip_address: getClientIp(req),
          details: 'Email not found'
        }).catch(() => {});

        return res.status(404).json({
          success: false,
          message: 'No account found with that email address.'
        });
      }

      const resetCode = generateResetCode();
      await PasswordResetModel.create({
        user_id: user.id,
        email: user.email,
        reset_token: resetCode,
        expiryMinutes: 15
      });

      await AuthLogModel.create({
        actor_type: 'admin',
        actor_identifier: user.email,
        user_id: user.id,
        action: 'PASSWORD_RESET_REQUEST',
        status: 'success',
        ip_address: getClientIp(req),
        details: 'Password reset code generated (15 min expiry)'
      }).catch(() => {});

      return res.json({
        success: true,
        message: 'A 6-digit password reset code has been generated and expires in 15 minutes.',
        data: {
          email: user.email,
          expiresInMinutes: 15,
          ...(env.nodeEnv !== 'production' ? { resetCode } : {})
        }
      });
    } catch (err) {
      return next(err);
    }
  },

  async resetPassword(req, res, next) {
    try {
      const { email, reset_code, new_password } = req.body;
      const trimmedEmail = String(email || '').trim().toLowerCase();

      if (String(new_password || '').length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters.'
        });
      }

      const resetRecord = await PasswordResetModel.findValid(trimmedEmail, String(reset_code).trim());
      if (!resetRecord) {
        await AuthLogModel.create({
          actor_type: 'admin',
          actor_identifier: trimmedEmail,
          action: 'PASSWORD_RESET_CONFIRM',
          status: 'failed',
          ip_address: getClientIp(req),
          details: 'Invalid or expired reset code'
        }).catch(() => {});

        return res.status(400).json({
          success: false,
          message: 'Invalid or expired reset code.'
        });
      }

      const passwordHash = hashPassword(new_password);
      await UserModel.updatePassword(resetRecord.user_id, passwordHash);
      await PasswordResetModel.markUsed(resetRecord.id);

      await AuthLogModel.create({
        actor_type: 'admin',
        actor_identifier: trimmedEmail,
        user_id: resetRecord.user_id,
        action: 'PASSWORD_RESET_CONFIRM',
        status: 'success',
        ip_address: getClientIp(req),
        details: 'Password reset completed'
      }).catch(() => {});

      return res.json({
        success: true,
        message: 'Password updated successfully. You can now sign in.'
      });
    } catch (err) {
      return next(err);
    }
  },

  async updateProfile(req, res, next) {
    try {
      const fullName = String(req.body.full_name || '').trim();
      const firmName = String(req.body.firm_name || '').trim();
      if (fullName.length < 2) {
        return res.status(400).json({
          success: false,
          message: 'Full name must be at least 2 characters.'
        });
      }
      const updated = await UserModel.updateProfile(req.user.id, {
        full_name: fullName,
        firm_name: firmName || req.user.firm_name
      });
      return res.json({
        success: true,
        data: { user: formatUserResponse(updated) }
      });
    } catch (err) {
      return next(err);
    }
  },

  async changePassword(req, res, next) {
    try {
      const { current_password, new_password } = req.body;
      if (String(new_password || '').length < 6) {
        return res.status(400).json({
          success: false,
          message: 'New password must be at least 6 characters.'
        });
      }

      const fullUser = await UserModel.findByIdWithPassword(req.user.id);
      if (!fullUser || !verifyPassword(current_password, fullUser.password_hash)) {
        return res.status(400).json({
          success: false,
          message: 'Current password is incorrect.'
        });
      }

      await UserModel.updatePassword(req.user.id, hashPassword(new_password));
      await AuthLogModel.create({
        actor_type: 'admin',
        actor_identifier: req.user.email,
        user_id: req.user.id,
        action: 'PASSWORD_CHANGE',
        status: 'success',
        ip_address: getClientIp(req),
        details: 'Changed account password'
      }).catch(() => {});

      return res.json({ success: true, message: 'Password updated successfully.' });
    } catch (err) {
      return next(err);
    }
  },

  async listUsers(_req, res, next) {
    try {
      const users = await UserModel.findAll();
      return res.json({
        success: true,
        count: users.length,
        data: users.map(formatUserResponse)
      });
    } catch (err) {
      return next(err);
    }
  },

  async updateUserRoleAndStatus(req, res, next) {
    try {
      const targetId = Number(req.params.id);
      const { role, status } = req.body;

      if (role && !['Admin', 'Executive'].includes(role)) {
        return res.status(400).json({ success: false, message: 'Role must be Admin or Executive.' });
      }
      if (status && !['Active', 'Inactive'].includes(status)) {
        return res.status(400).json({ success: false, message: 'Status must be Active or Inactive.' });
      }
      if (targetId === req.user.id && status === 'Inactive') {
        return res.status(400).json({ success: false, message: 'You cannot deactivate your own active session.' });
      }

      const updated = await UserModel.updateRoleAndStatus(targetId, { role, status });
      if (!updated) {
        return res.status(404).json({ success: false, message: 'User not found.' });
      }

      await AuthLogModel.create({
        actor_type: 'admin',
        actor_identifier: req.user.email,
        user_id: req.user.id,
        action: 'RBAC_USER_UPDATE',
        status: 'success',
        ip_address: getClientIp(req),
        details: `Updated user ${updated.email} -> role=${updated.role}, status=${updated.status}`
      }).catch(() => {});

      return res.json({
        success: true,
        data: formatUserResponse(updated)
      });
    } catch (err) {
      return next(err);
    }
  },

  async listAuthLogs(req, res, next) {
    try {
      const logs = await AuthLogModel.findAll({
        actor_type: req.query.actor_type,
        status: req.query.status,
        limit: req.query.limit
      });
      return res.json({
        success: true,
        count: logs.length,
        data: logs
      });
    } catch (err) {
      return next(err);
    }
  }
};

module.exports = AuthController;
