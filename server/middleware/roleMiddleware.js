const roleMiddleware = (...allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ message: 'Authentication required' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({ message: 'Access denied. Insufficient permissions.' });
    }

    next();
  };
};

const departmentAccessMiddleware = (req, res, next) => {
  if (req.user.role === 'super_admin') {
    return next();
  }

  if (req.user.role === 'department_admin' && req.user.department) {
    req.departmentFilter = req.user.department;
    return next();
  }

  return res.status(403).json({ message: 'Access denied' });
};

module.exports = { roleMiddleware, departmentAccessMiddleware };
