// Middleware to check if user has required role
const requireRole = (allowedRoles) => {
  return (req, res, next) => {
    if (!req.user) {
      return res.status(401).json({ error: 'Authentication required' });
    }

    if (!allowedRoles.includes(req.user.role)) {
      return res.status(403).json({
        error: 'Access denied. Insufficient permissions.'
      });
    }

    next();
  };
};

// Specific role checkers
const requireAdmin = requireRole(['admin']);
const requireInstitute = requireRole(['institute']);
const requireStudent = requireRole(['student']);
const requireCompany = requireRole(['company']);
const requireAdminOrInstitute = requireRole(['admin', 'institute']);
const requireStudentOrCompany = requireRole(['student', 'company']);

module.exports = {
  requireRole,
  requireAdmin,
  requireInstitute,
  requireStudent,
  requireCompany,
  requireAdminOrInstitute,
  requireStudentOrCompany
};
