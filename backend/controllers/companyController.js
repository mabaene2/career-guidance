const { db } = require('../config/firebase');

// Compute a match score between a student's profile and a job
const scoreStudentForJob = (studentData, jobData) => {
  const analysis = studentData.transcriptAnalysis || {};
  const studentQuals = (analysis.qualifications || []).map(q => q.toLowerCase());
  const gpa = typeof analysis.gpa === 'number' ? analysis.gpa : 0;
  const certificates = (studentData.certificates || []).map(c => (c.name || c).toString().toLowerCase());
  const experiences = (studentData.experience || []).map(e => [e.role, e.field, e.description].filter(Boolean).join(' ').toLowerCase());

  const text = [jobData.title, jobData.description]
    .filter(Boolean)
    .join(' ')
    .toLowerCase();

  // Qualifications match (weight 0.4)
  let qualScore = 0;
  if (jobData.requirements) {
    const reqs = Array.isArray(jobData.requirements)
      ? jobData.requirements
      : jobData.requirements.split(',');
    const reqsLower = reqs.map(r => r.toString().toLowerCase().trim()).filter(Boolean);
    const matches = reqsLower.filter(req => studentQuals.some(q => q.includes(req) || req.includes(q))).length;
    if (reqsLower.length > 0) {
      qualScore = Math.min(1, matches / reqsLower.length);
    }
  } else {
    // If no explicit requirements, try relevance by title/description
    qualScore = studentQuals.some(q => text.includes(q)) ? 0.6 : 0.3;
  }

  // GPA score (weight 0.2)
  const minGPA = typeof jobData.minGPA === 'number' ? jobData.minGPA : 2.5;
  const gpaScore = gpa <= 0 ? 0 : Math.max(0, Math.min(1, (gpa - minGPA) / (4.5 - minGPA)));

  // Certificates relevance (weight 0.2)
  let certScore = 0;
  if (certificates.length > 0) {
    const certMatches = certificates.filter(c => text.includes(c)).length;
    certScore = Math.min(1, certMatches / Math.max(1, certificates.length));
  }

  // Experience relevance (weight 0.2)
  let expScore = 0;
  if (experiences.length > 0) {
    const expMatches = experiences.filter(e => text.includes(e)).length;
    expScore = Math.min(1, expMatches / Math.max(1, experiences.length));
  }

  const score = 0.4 * qualScore + 0.2 * gpaScore + 0.2 * certScore + 0.2 * expScore;
  return parseFloat(score.toFixed(3));
};

// Get matching jobs for student based on transcript and profile
const getMatchingJobsForStudent = async (studentId) => {
  try {
    // Get student transcript analysis
    const studentDoc = await db.collection('users').doc(studentId).get();
    if (!studentDoc.exists) {
      return [];
    }

    const studentData = studentDoc.data();
    const transcriptAnalysis = studentData.transcriptAnalysis;

    if (!transcriptAnalysis) {
      return [];
    }

    // Get all active job postings
    const jobsRef = db.collection('jobPostings').where('status', '==', 'active');
    const jobsSnapshot = await jobsRef.get();
    const scored = [];

    for (const jobDoc of jobsSnapshot.docs) {
      const jobData = jobDoc.data();
      const score = scoreStudentForJob(studentData, jobData);
      if (score >= 0.5) {
        const companyDoc = await db.collection('companies').doc(jobData.companyId).get();
        scored.push({
          id: jobDoc.id,
          ...jobData,
          company: companyDoc.exists ? companyDoc.data() : null,
          matchScore: score
        });
      }
    }

    // Return top matches
    scored.sort((a, b) => b.matchScore - a.matchScore);
    return scored.slice(0, 3);
  } catch (error) {
    console.error('Error getting matching jobs:', error);
    return [];
  }
};

// Get company profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();
    const companyDoc = await db.collection('companies').doc(userData.companyId).get();

    if (!companyDoc.exists) {
      return res.status(404).json({ error: 'Company not found' });
    }

    res.json({ id: companyDoc.id, ...companyDoc.data() });
  } catch (error) {
    console.error('Error getting profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

// Update company profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();
    const updateData = { ...req.body, updatedAt: new Date() };

    await db.collection('companies').doc(userData.companyId).update(updateData);
    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

// Get company's job postings
const getMyJobs = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();
    const jobsRef = db.collection('jobPostings').where('companyId', '==', userData.companyId);
    const snapshot = await jobsRef.get();
    const jobs = [];

    snapshot.forEach(doc => {
      jobs.push({ id: doc.id, ...doc.data() });
    });

    res.json(jobs);
  } catch (error) {
    console.error('Error getting jobs:', error);
    res.status(500).json({ error: 'Failed to fetch jobs' });
  }
};

// Create job posting
const createJobPosting = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();
    const { title, description, requirements, location, salary, type, deadline } = req.body;

    const jobData = {
      companyId: userData.companyId,
      title,
      description,
      requirements,
      location,
      salary,
      type,
      deadline: deadline ? new Date(deadline) : null,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const docRef = await db.collection('jobPostings').add(jobData);

    // Notify qualified students
    try {
      await notifyQualifiedStudentsForJob(docRef.id, jobData);
    } catch (notifyErr) {
      console.error('Error notifying qualified students:', notifyErr);
    }

    res.status(201).json({ id: docRef.id, ...jobData });
  } catch (error) {
    console.error('Error creating job posting:', error);
    res.status(500).json({ error: 'Failed to create job posting' });
  }
};

// Notify qualified students for a newly created job
const notifyQualifiedStudentsForJob = async (jobId, jobData) => {
  try {
    const usersRef = db.collection('users').where('role', '==', 'student');
    const usersSnapshot = await usersRef.get();

    const batch = db.batch();
    let notifiedCount = 0;
    usersSnapshot.forEach((userDoc) => {
      const studentData = userDoc.data();
      if (!studentData || !studentData.transcriptAnalysis) return;
      const score = scoreStudentForJob(studentData, jobData);
      if (score >= 0.6) {
        const notifRef = db.collection('notifications').doc();
        batch.set(notifRef, {
          userId: userDoc.id,
          type: 'job_recommendation',
          jobId,
          title: `New job match: ${jobData.title}`,
          message: 'A new job matches your profile. Tap to view details.',
          matchScore: score,
          createdAt: new Date(),
          read: false
        });
        notifiedCount++;
      }
    });

    if (notifiedCount > 0) {
      await batch.commit();
    }
  } catch (error) {
    console.error('notifyQualifiedStudentsForJob error:', error);
  }
};

// Update job posting
const updateJobPosting = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body, updatedAt: new Date() };

    if (updateData.deadline) {
      updateData.deadline = new Date(updateData.deadline);
    }

    await db.collection('jobPostings').doc(id).update(updateData);
    res.json({ message: 'Job posting updated successfully' });
  } catch (error) {
    console.error('Error updating job posting:', error);
    res.status(500).json({ error: 'Failed to update job posting' });
  }
};

// Delete job posting
const deleteJobPosting = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection('jobPostings').doc(id).delete();
    res.json({ message: 'Job posting deleted successfully' });
  } catch (error) {
    console.error('Error deleting job posting:', error);
    res.status(500).json({ error: 'Failed to delete job posting' });
  }
};

// Get job applications
const getJobApplications = async (req, res) => {
  try {
    const { id } = req.params;
    const applicationsRef = db.collection('jobApplications').where('jobId', '==', id);
    const snapshot = await applicationsRef.get();
    const applications = [];

    for (const doc of snapshot.docs) {
      const applicationData = doc.data();

      // Get student details
      const studentDoc = await db.collection('users').doc(applicationData.studentId).get();

      applications.push({
        id: doc.id,
        ...applicationData,
        student: studentDoc.exists ? studentDoc.data() : null
      });
    }

    res.json(applications);
  } catch (error) {
    console.error('Error getting job applications:', error);
    res.status(500).json({ error: 'Failed to fetch job applications' });
  }
};

// Get qualified applicants
const getQualifiedApplicants = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();

    // Get all job postings for this company
    const jobsRef = db.collection('jobPostings').where('companyId', '==', userData.companyId);
    const jobsSnapshot = await jobsRef.get();
    const jobIds = jobsSnapshot.docs.map(doc => doc.id);

    if (jobIds.length === 0) {
      return res.json([]);
    }

    // Get applications for these jobs
    const applicationsRef = db.collection('jobApplications').where('jobId', 'in', jobIds);
    const snapshot = await applicationsRef.get();
    const applicants = [];

    for (const doc of snapshot.docs) {
      const applicationData = doc.data();

      // Get student and job details
      const [studentDoc, jobDoc] = await Promise.all([
        db.collection('users').doc(applicationData.studentId).get(),
        db.collection('jobPostings').doc(applicationData.jobId).get()
      ]);

      applicants.push({
        id: doc.id,
        ...applicationData,
        student: studentDoc.exists ? studentDoc.data() : null,
        job: jobDoc.exists ? jobDoc.data() : null
      });
    }

    res.json(applicants);
  } catch (error) {
    console.error('Error getting qualified applicants:', error);
    res.status(500).json({ error: 'Failed to fetch qualified applicants' });
  }
};

// Get applicant details
const getApplicantDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const applicationDoc = await db.collection('jobApplications').doc(id).get();

    if (!applicationDoc.exists) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const applicationData = applicationDoc.data();

    // Get student and job details
    const [studentDoc, jobDoc] = await Promise.all([
      db.collection('users').doc(applicationData.studentId).get(),
      db.collection('jobPostings').doc(applicationData.jobId).get()
    ]);

    const application = {
      id: applicationDoc.id,
      ...applicationData,
      student: studentDoc.exists ? studentDoc.data() : null,
      job: jobDoc.exists ? jobDoc.data() : null
    };

    res.json(application);
  } catch (error) {
    console.error('Error getting applicant details:', error);
    res.status(500).json({ error: 'Failed to fetch applicant details' });
  }
};

// Update application status
const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await db.collection('jobApplications').doc(id).update({
      status,
      updatedAt: new Date()
    });

    res.json({ message: 'Application status updated successfully' });
  } catch (error) {
    console.error('Error updating application status:', error);
    res.status(500).json({ error: 'Failed to update application status' });
  }
};

// Schedule interview
const scheduleInterview = async (req, res) => {
  try {
    const { id } = req.params;
    const { interviewDate, interviewType, notes } = req.body;

    await db.collection('jobApplications').doc(id).update({
      interviewScheduled: true,
      interviewDate: new Date(interviewDate),
      interviewType,
      interviewNotes: notes,
      updatedAt: new Date()
    });

    res.json({ message: 'Interview scheduled successfully' });
  } catch (error) {
    console.error('Error scheduling interview:', error);
    res.status(500).json({ error: 'Failed to schedule interview' });
  }
};

// Get company statistics
const getCompanyStats = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();

    // Get job postings count
    const jobsRef = db.collection('jobPostings').where('companyId', '==', userData.companyId);
    const jobsSnapshot = await jobsRef.get();

    // Get applications count
    const jobIds = jobsSnapshot.docs.map(doc => doc.id);
    let applicationsCount = 0;

    if (jobIds.length > 0) {
      const applicationsRef = db.collection('jobApplications').where('jobId', 'in', jobIds);
      const applicationsSnapshot = await applicationsRef.get();
      applicationsCount = applicationsSnapshot.size;
    }

    res.json({
      totalJobs: jobsSnapshot.size,
      totalApplications: applicationsCount
    });
  } catch (error) {
    console.error('Error getting company stats:', error);
    res.status(500).json({ error: 'Failed to fetch company stats' });
  }
};

// Get job statistics
const getJobStats = async (req, res) => {
  try {
    const { id } = req.params;
    const applicationsRef = db.collection('jobApplications').where('jobId', '==', id);
    const snapshot = await applicationsRef.get();

    let totalApplications = 0;
    let pending = 0;
    let shortlisted = 0;
    let rejected = 0;
    let hired = 0;

    snapshot.forEach(doc => {
      const data = doc.data();
      totalApplications++;
      if (data.status === 'shortlisted') shortlisted++;
      else if (data.status === 'rejected') rejected++;
      else if (data.status === 'hired') hired++;
      else pending++;
    });

    res.json({
      totalApplications,
      pending,
      shortlisted,
      rejected,
      hired
    });
  } catch (error) {
    console.error('Error getting job stats:', error);
    res.status(500).json({ error: 'Failed to fetch job stats' });
  }
};

// Get notifications
const getNotifications = async (req, res) => {
  try {
    const userId = req.user.uid;
    const notificationsRef = db.collection('notifications')
      .where('userId', '==', userId)
      .orderBy('createdAt', 'desc')
      .limit(50);

    const snapshot = await notificationsRef.get();
    const notifications = [];

    snapshot.forEach(doc => {
      notifications.push({ id: doc.id, ...doc.data() });
    });

    res.json(notifications);
  } catch (error) {
    console.error('Error getting notifications:', error);
    res.status(500).json({ error: 'Failed to fetch notifications' });
  }
};

// Mark notification as read
const markNotificationRead = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.uid;

    // Verify notification belongs to user
    const notificationDoc = await db.collection('notifications').doc(id).get();

    if (!notificationDoc.exists) {
      return res.status(404).json({ error: 'Notification not found' });
    }

    const notificationData = notificationDoc.data();

    if (notificationData.userId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await db.collection('notifications').doc(id).update({
      read: true,
      updatedAt: new Date()
    });

    res.json({ message: 'Notification marked as read' });
  } catch (error) {
    console.error('Error marking notification as read:', error);
    res.status(500).json({ error: 'Failed to mark notification as read' });
  }
};

// Get matching jobs for a student based on their transcript (API endpoint)
const getMatchingJobsForStudentAPI = async (req, res) => {
  try {
    const { studentId } = req.params;
    const companyUserId = req.user.uid;

    // Get company info
    const userDoc = await db.collection('users').doc(companyUserId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }
    const userData = userDoc.data();

    // Get student profile and transcript analysis
    const studentDoc = await db.collection('users').doc(studentId).get();
    if (!studentDoc.exists) {
      return res.status(404).json({ error: 'Student not found' });
    }
    const studentData = studentDoc.data();

    if (!studentData.transcriptAnalysis) {
      return res.json({ matchingJobs: [], message: 'No transcript analysis available for this student' });
    }

    // Get company's active job postings
    const jobsRef = db.collection('jobPostings')
      .where('companyId', '==', userData.companyId)
      .where('status', '==', 'active');

    const jobsSnapshot = await jobsRef.get();
    const matchingJobs = [];

    for (const jobDoc of jobsSnapshot.docs) {
      const jobData = jobDoc.data();

      // Check if student's qualifications match job requirements
      let isMatch = true;
      if (jobData.requirements && jobData.requirements.length > 0) {
        const studentQuals = studentData.transcriptAnalysis.qualifications.map(q => q.toLowerCase());
        const jobReqs = jobData.requirements.map(req => req.toLowerCase());

        // Check if student has at least some of the required qualifications
        const hasMatchingQuals = jobReqs.some(req =>
          studentQuals.some(qual => qual.includes(req) || req.includes(qual))
        );

        if (!hasMatchingQuals) {
          isMatch = false;
        }
      }

      // Check GPA requirement
      if (jobData.minGPA && studentData.transcriptAnalysis.gpa < jobData.minGPA) {
        isMatch = false;
      }

      if (isMatch) {
        matchingJobs.push({
          id: jobDoc.id,
          ...jobData,
          matchReason: `Matches qualifications: ${studentData.transcriptAnalysis.qualifications.join(', ')}`
        });
      }
    }

    res.json({
      matchingJobs: matchingJobs.slice(0, 3), // Return top 3 matches
      studentQualifications: studentData.transcriptAnalysis.qualifications,
      studentGPA: studentData.transcriptAnalysis.gpa
    });
  } catch (error) {
    console.error('Error getting matching jobs:', error);
    res.status(500).json({ error: 'Failed to get matching jobs' });
  }
};

module.exports = {
  scoreStudentForJob,
  getMatchingJobsForStudent,
  getMatchingJobsForStudentAPI,
  getProfile,
  updateProfile,
  getMyJobs,
  createJobPosting,
  updateJobPosting,
  deleteJobPosting,
  getJobApplications,
  getQualifiedApplicants,
  getApplicantDetails,
  updateApplicationStatus,
  scheduleInterview,
  getCompanyStats,
  getJobStats,
  getNotifications,
  markNotificationRead,
  notifyQualifiedStudentsForJob
};
