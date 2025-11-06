const express = require('express');
const router = express.Router();
const { verifyToken } = require('../middleware/auth');
const { requireCompany } = require('../middleware/roleCheck');
const companyController = require('../controllers/companyController');

// Apply authentication and company role check to all routes
router.use(verifyToken);
router.use(requireCompany);

// Profile management
router.get('/profile', companyController.getProfile);
router.put('/profile', companyController.updateProfile);

// Job posting management
router.get('/jobs', companyController.getMyJobs);
router.post('/jobs', companyController.createJobPosting);
router.put('/jobs/:id', companyController.updateJobPosting);
router.delete('/jobs/:id', companyController.deleteJobPosting);
router.get('/jobs/:id/applications', companyController.getJobApplications);

// Applicant management
router.get('/applicants', companyController.getQualifiedApplicants);
router.get('/applicants/:id', companyController.getApplicantDetails);
router.put('/applicants/:id/status', companyController.updateApplicationStatus);
router.post('/applicants/:id/interview', companyController.scheduleInterview);

// Job statistics
router.get('/stats', companyController.getCompanyStats);
router.get('/jobs/:id/stats', companyController.getJobStats);

// Notifications
router.get('/notifications', companyController.getNotifications);
router.put('/notifications/:id/read', companyController.markNotificationRead);

// Student job matching
router.get('/students/:studentId/matching-jobs', companyController.getMatchingJobsForStudentAPI);

module.exports = router;
