const jwt = require('jsonwebtoken');
const config = require('../config');
const { AppError } = require('../utils/errors');

// 401: we do not know who you are
function authenticate(req, res, next) {
  const [scheme, token] = (req.headers.authorization || '').split(' ');
  if (scheme !== 'Bearer' || !token) throw new AppError(401, 'UNAUTHENTICATED', 'Login required');
  try {
    const payload = jwt.verify(token, config.jwtSecret, { algorithms: ['HS256'] });
    req.user = { id: Number(payload.sub), role: payload.role };
  } catch {
    throw new AppError(401, 'UNAUTHENTICATED', 'Invalid or expired token');
  }
  next();
}

// 403: we know who you are, but you may not do this
const requireRole = (role) => (req, res, next) => {
  if (req.user.role !== role) throw new AppError(403, 'FORBIDDEN', `Only a ${role} can do this`);
  next();
};

module.exports = { authenticate, requireRole };
