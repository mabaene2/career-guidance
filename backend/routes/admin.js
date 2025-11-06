const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const { requireAdmin } = require('../middleware/roleCheck');
const adminController = require('../controllers/adminController');

// Apply authentication and admin role check to all routes
router.use(verifyToken);
router.use(requireAdmin);

// Institution management
router.get('/institutions', adminController.getAllInstitutions);
router.post('/institutions', adminController.createInstitution);
router.put('/institutions/:id', adminController.updateInstitution);
router.delete('/institutions/:id', adminController.deleteInstitution);

// Faculty management
router.get('/faculties', adminController.getAllFaculties);
router.post('/faculties', adminController.createFaculty);
router.put('/faculties/:id', adminController.updateFaculty);
router.delete('/faculties/:id', adminController.deleteFaculty);

// Course management
router.get('/courses', adminController.getAllCourses);
router.post('/courses', adminController.createCourse);
router.put('/courses/:id', adminController.updateCourse);
router.delete('/courses/:id', adminController.deleteCourse);

// Company management
router.get('/companies', adminController.getAllCompanies);
router.put('/companies/:id/status', adminController.updateCompanyStatus);
router.delete('/companies/:id', adminController.deleteCompany);

// Admissions management
router.post('/admissions/publish', adminController.publishAdmissions);
router.get('/admissions/stats', adminController.getAdmissionStats);

// User management
router.get('/users', adminController.getAllUsers);
router.put('/users/:id/status', adminController.updateUserStatus);

// Reports
router.get('/reports/overview', adminController.getOverviewReport);
router.get('/reports/institutions', adminController.getInstitutionReport);
router.get('/reports/students', adminController.getStudentReport);
router.get('/reports/companies', adminController.getCompanyReport);

module.exports = router;
