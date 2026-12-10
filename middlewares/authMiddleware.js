const {
  getPermissionsForRole,
  verifyDownloadToken,
  verifyToken
} = require('../services/adminAuthService');
const UserModel = require('../models/userModel');

async function requireAuth(req, res, next) {
  try {
    const authHeader = req.headers.authorization || '';
    const token = authHeader.startsWith('Bearer ') ? authHeader.slice(7) : null;
    if (!token) {
      return res.status(401).json({ success: false, message: 'Authentication token required' });
    }

    const decoded = verifyToken(token);
    if (!decoded || !decoded.id) {
      return res.status(401).json({ success: false, message: 'Invalid or expired token' });
    }

    const user = await UserModel.findById(decoded.id);
    if (!user || user.status !== 'Active') {
      return res.status(401).json({ success: false, message: 'User account not found or inactive' });
    }

    req.user = {
      ...user,
      permissions: getPermissionsForRole(user.role)
    };
    return next();
  } catch (err) {
    return next(err);
  }
}

function requireRole(...allowedRoles) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        success: false,
        message: `Access denied: ${allowedRoles.join(' or ')} role required`
      });
    }
    return next();
  };
}

function requirePermission(permission) {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ success: false, message: 'Authentication required' });
    }
    const perms = req.user.permissions || getPermissionsForRole(req.user.role);
    if (!perms.includes(permission)) {
      return res.status(403).json({
        success: false,
        message: `Insufficient permissions (${permission} required)`
      });
    }
    return next();
  };
}

async function requireAuthOrSignedDownload(req, res, next) {
  const signedToken = req.query.token;
  if (signedToken) {
    const verified = verifyDownloadToken(signedToken, req.params.id);
    if (!verified) {
      return res.status(401).json({ success: false, message: 'Invalid or expired document download link' });
    }
    req.downloadGrant = verified;
    return next();
  }
  return requireAuth(req, res, next);
}

module.exports = {
  requireAuth,
  requireRole,
  requirePermission,
  requireAuthOrSignedDownload
};
