const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const { requireStudent } = require('../middleware/roleCheck');
const studentController = require('../controllers/studentController');

// Apply authentication and student role check to all routes
router.use(verifyToken);
router.use(requireStudent);

// Profile management
router.get('/profile', studentController.getProfile);
router.put('/profile', studentController.updateProfile);

// Course discovery and application
router.get('/institutions', studentController.getInstitutions);
router.get('/courses', studentController.getAvailableCourses);
router.get('/courses/:id', studentController.getCourseDetails);
router.post('/applications', studentController.submitApplication);
router.get('/applications', studentController.getMyApplications);
router.delete('/applications/:id', studentController.withdrawApplication);

// Admissions
router.get('/admissions', studentController.getAdmissionResults);
router.post('/admissions/select/:applicationId', studentController.selectAdmission);

// Eligible courses
router.get('/eligible-courses', studentController.getEligibleCourses);

// Document upload
router.post('/documents/transcript', studentController.uploadTranscript);
router.post('/documents/certificates', studentController.uploadCertificates);
router.get('/documents', studentController.getMyDocuments);

// Job opportunities
router.get('/jobs', studentController.getJobPostings);
router.get('/jobs/:id', studentController.getJobDetails);
router.post('/jobs/:id/apply', studentController.applyForJob);
router.get('/job-applications', studentController.getMyJobApplications);

// Notifications
router.get('/notifications', studentController.getNotifications);
router.put('/notifications/:id/read', studentController.markNotificationRead);

// Graduation status
router.put('/graduation', studentController.updateGraduationStatus);

// Prospectuses
router.get('/prospectuses', studentController.getProspectuses);
router.get('/prospectuses/download/:filename', studentController.downloadProspectus);

module.exports = router;
