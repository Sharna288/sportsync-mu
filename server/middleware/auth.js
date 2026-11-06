const jwt = require('jsonwebtoken');
const User = require('../models/User');

async function requireAuth(request, response, next) {
  try {
    const authorization = request.headers.authorization || '';
    const token = authorization.startsWith('Bearer ') ? authorization.slice(7) : null;
    if (!token) return response.status(401).json({ message: 'Authentication is required.' });

    const payload = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(payload.userId).select('-password');
    if (!user) return response.status(401).json({ message: 'Account no longer exists.' });

    request.user = user;
    next();
  } catch (_error) {
    return response.status(401).json({ message: 'Your session is invalid or has expired.' });
  }
}

function requireAdmin(request, response, next) {
  if (request.user?.role !== 'admin') {
    return response.status(403).json({ message: 'Administrator access is required.' });
  }
  next();
}

function requireRole(...roles) {
  return (request, response, next) => {
    if (!request.user || !roles.includes(request.user.role)) {
      return response.status(403).json({ message: `This action requires one of these roles: ${roles.join(', ')}.` });
    }
    next();
  };
}

function requireApprovedMember(request, response, next) {
  if (request.user?.role === 'member' && request.user.status !== 'Approved') {
    return response.status(403).json({ message: 'Membership approval is required for this action.' });
  }
  next();
}

module.exports = { requireAuth, requireAdmin, requireRole, requireApprovedMember };
