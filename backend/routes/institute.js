const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const { requireInstitute } = require('../middleware/roleCheck');
const instituteController = require('../controllers/instituteController');

// Apply authentication and institute role check to all routes
router.use(verifyToken);
router.use(requireInstitute);

// Profile management
router.get('/profile', instituteController.getProfile);
router.put('/profile', instituteController.updateProfile);

// Faculty management
router.get('/faculties', instituteController.getFaculties);
router.post('/faculties', instituteController.createFaculty);
router.put('/faculties/:id', instituteController.updateFaculty);
router.delete('/faculties/:id', instituteController.deleteFaculty);

// Course management
router.get('/courses', instituteController.getCourses);
router.post('/courses', instituteController.createCourse);
router.put('/courses/:id', instituteController.updateCourse);
router.delete('/courses/:id', instituteController.deleteCourse);

// Application management
router.get('/applications', instituteController.getApplications);
router.get('/applications/:id', instituteController.getApplicationDetails);
router.put('/applications/:id/status', instituteController.updateApplicationStatus);

// Admissions
router.post('/admissions/publish', instituteController.publishAdmissions);
router.get('/admissions/stats', instituteController.getAdmissionStats);

// Student management
router.get('/students', instituteController.getAdmittedStudents);
router.put('/students/:id/status', instituteController.updateStudentStatus);

// Waitlist management
router.get('/waitlist', instituteController.getWaitlist);
router.post('/waitlist/promote/:applicationId', instituteController.promoteFromWaitlist);

module.exports = router;
