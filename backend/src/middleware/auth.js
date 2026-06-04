const authenticate = (req, res, next) => {
  if (!req.session.userId) {
    return res.status(401).json({ message: 'Access denied. Please login' });
  }
  next();
};

const authorize = (...roles) => {
  return (req, res, next) => {
    if (!roles.includes(req.session.role)) {
      return res.status(403).json({ message: 'Access denied. Insufficient permissions' });
    }
    next();
  };
};

module.exports = { authenticate, authorize };
