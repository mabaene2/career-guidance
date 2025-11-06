import axios from 'axios';
import { auth } from './firebase';

// Create axios instance
const api = axios.create({
  baseURL: process.env.REACT_APP_API_URL || 'http://localhost:5000/api',
  headers: {
    'Content-Type': 'application/json',
  },
});

// Request interceptor to add auth token
api.interceptors.request.use(
  async (config) => {
    try {
      const user = auth.currentUser;
      if (user) {
        const token = await user.getIdToken();
        config.headers.Authorization = `Bearer ${token}`;
      }
    } catch (error) {
      console.error('Error getting auth token:', error);
    }
    return config;
  },
  (error) => {
    return Promise.reject(error);
  }
);

// Response interceptor to handle errors
api.interceptors.response.use(
  (response) => response,
  (error) => {
    if (error.response?.status === 401) {
      // Token expired or invalid, redirect to login
      localStorage.removeItem('user');
      window.location.href = '/login';
    }
    return Promise.reject(error);
  }
);

// Auth API
export const authAPI = {
  login: (email, password) => api.post('/auth/login', { email, password }),
  register: (userData) => api.post('/auth/register', userData),
  logout: () => api.post('/auth/logout'),
  verifyEmail: (token) => api.post('/auth/verify-email', { token }),
  resetPassword: (email) => api.post('/auth/reset-password', { email }),
  updatePassword: (token, password) => api.post('/auth/update-password', { token, password }),
};

// Admin API
export const adminAPI = {
  // Institutions
  getInstitutions: () => api.get('/admin/institutions'),
  createInstitution: (data) => api.post('/admin/institutions', data),
  updateInstitution: (id, data) => api.put(`/admin/institutions/${id}`, data),
  deleteInstitution: (id) => api.delete(`/admin/institutions/${id}`),

  // Faculties
  getFaculties: () => api.get('/admin/faculties'),
  createFaculty: (data) => api.post('/admin/faculties', data),
  updateFaculty: (id, data) => api.put(`/admin/faculties/${id}`, data),
  deleteFaculty: (id) => api.delete(`/admin/faculties/${id}`),

  // Courses
  getCourses: () => api.get('/admin/courses'),
  createCourse: (data) => api.post('/admin/courses', data),
  updateCourse: (id, data) => api.put(`/admin/courses/${id}`, data),
  deleteCourse: (id) => api.delete(`/admin/courses/${id}`),

  // Companies
  getCompanies: () => api.get('/admin/companies'),
  updateCompanyStatus: (id, status) => api.put(`/admin/companies/${id}/status`, { status }),
  deleteCompany: (id) => api.delete(`/admin/companies/${id}`),

  // Admissions
  publishAdmissions: (data) => api.post('/admin/admissions/publish', data),
  getAdmissionStats: () => api.get('/admin/admissions/stats'),

  // Users
  getUsers: () => api.get('/admin/users'),
  updateUserStatus: (id, status) => api.put(`/admin/users/${id}/status`, { status }),

  // Reports
  getOverviewReport: () => api.get('/admin/reports/overview'),
  getInstitutionReport: () => api.get('/admin/reports/institutions'),
  getStudentReport: () => api.get('/admin/reports/students'),
  getCompanyReport: () => api.get('/admin/reports/companies'),
};

// Institute API
export const instituteAPI = {
  // Profile
  getProfile: () => api.get('/institute/profile'),
  updateProfile: (data) => api.put('/institute/profile', data),

  // Faculties
  getFaculties: () => api.get('/institute/faculties'),
  createFaculty: (data) => api.post('/institute/faculties', data),
  updateFaculty: (id, data) => api.put(`/institute/faculties/${id}`, data),
  deleteFaculty: (id) => api.delete(`/institute/faculties/${id}`),

  // Courses
  getCourses: () => api.get('/institute/courses'),
  createCourse: (data) => api.post('/institute/courses', data),
  updateCourse: (id, data) => api.put(`/institute/courses/${id}`, data),
  deleteCourse: (id) => api.delete(`/institute/courses/${id}`),

  // Applications
  getApplications: () => api.get('/institute/applications'),
  getApplicationDetails: (id) => api.get(`/institute/applications/${id}`),
  updateApplicationStatus: (id, status) => api.put(`/institute/applications/${id}/status`, { status }),

  // Admissions
  publishAdmissions: () => api.post('/institute/admissions/publish'),
  getAdmissionStats: () => api.get('/institute/admissions/stats'),
  getAdmittedStudents: () => api.get('/institute/admitted-students'),
  updateStudentStatus: (id, status) => api.put(`/institute/students/${id}/status`, { status }),
  getWaitlist: () => api.get('/institute/waitlist'),
  promoteFromWaitlist: (applicationId) => api.put(`/institute/waitlist/${applicationId}/promote`),
};

// Student API
export const studentAPI = {
  // Profile
  getProfile: () => api.get('/student/profile'),
  updateProfile: (data) => api.put('/student/profile', data),

  // Institutions & Courses
  getInstitutions: () => api.get('/student/institutions'),
  getAvailableCourses: () => api.get('/student/courses'),
  getCourseDetails: (id) => api.get(`/student/courses/${id}`),

  // Applications
  submitApplication: (data) => api.post('/student/applications', data),
  getMyApplications: () => api.get('/student/applications'),
  withdrawApplication: (id) => api.delete(`/student/applications/${id}`),

  // Admissions
  getAdmissionResults: () => api.get('/student/admissions'),
  selectAdmission: (applicationId) => api.put(`/student/admissions/${applicationId}/select`),

  // Documents
  uploadTranscript: (fileUrl) => api.post('/student/documents/transcript', { fileUrl }),
  uploadCertificates: (fileUrls) => api.post('/student/documents/certificates', { fileUrls }),
  getMyDocuments: () => api.get('/student/documents'),

  // Eligible courses
  getEligibleCourses: () => api.get('/student/eligible-courses'),

  // Jobs
  getJobPostings: () => api.get('/student/jobs'),
  getJobDetails: (id) => api.get(`/student/jobs/${id}`),
  applyForJob: (id) => api.post(`/student/jobs/${id}/apply`),
  getMyJobApplications: () => api.get('/student/job-applications'),

  // Notifications
  getNotifications: () => api.get('/student/notifications'),
  markNotificationRead: (id) => api.put(`/student/notifications/${id}/read`),

  // Graduation
  updateGraduationStatus: (data) => api.put('/student/graduation', data),
};

// Company API
export const companyAPI = {
  // Profile
  getProfile: () => api.get('/company/profile'),
  updateProfile: (data) => api.put('/company/profile', data),

  // Jobs
  getMyJobs: () => api.get('/company/jobs'),
  createJobPosting: (data) => api.post('/company/jobs', data),
  updateJobPosting: (id, data) => api.put(`/company/jobs/${id}`, data),
  deleteJobPosting: (id) => api.delete(`/company/jobs/${id}`),
  getJobApplications: (id) => api.get(`/company/jobs/${id}/applications`),

  // Applicants
  getQualifiedApplicants: () => api.get('/company/applicants'),
  getApplicantDetails: (id) => api.get(`/company/applicants/${id}`),
  updateApplicationStatus: (id, status) => api.put(`/company/applicants/${id}/status`, { status }),
  scheduleInterview: (id, data) => api.post(`/company/applicants/${id}/interview`, data),

  // Statistics
  getCompanyStats: () => api.get('/company/stats'),
  getJobStats: (id) => api.get(`/company/jobs/${id}/stats`),

  // Notifications
  getNotifications: () => api.get('/company/notifications'),
  markNotificationRead: (id) => api.put(`/company/notifications/${id}/read`),

  // Student job matching
  getMatchingJobsForStudent: (studentId) => api.get(`/company/students/${studentId}/matching-jobs`),
};

export default api;
