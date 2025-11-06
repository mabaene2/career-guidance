const { db } = require('../config/firebase');

// Get student profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    res.json({ id: userDoc.id, ...userDoc.data() });
  } catch (error) {
    console.error('Error getting profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

// Update student profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.uid;
    const updateData = { ...req.body, updatedAt: new Date() };

    await db.collection('users').doc(userId).update(updateData);
    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

// Get all institutions
const getInstitutions = async (req, res) => {
  try {
    const institutionsRef = db.collection('institutions').where('status', '==', 'active');
    const snapshot = await institutionsRef.get();
    const institutions = [];

    snapshot.forEach(doc => {
      institutions.push({ id: doc.id, ...doc.data() });
    });

    res.json(institutions);
  } catch (error) {
    console.error('Error getting institutions:', error);
    res.status(500).json({ error: 'Failed to fetch institutions' });
  }
};

// Get available courses
const getAvailableCourses = async (req, res) => {
  try {
    const coursesRef = db.collection('courses').where('status', '==', 'active');
    const snapshot = await coursesRef.get();
    const courses = [];

    for (const doc of snapshot.docs) {
      const courseData = doc.data();

      // Get faculty details first
      const facultyDoc = await db.collection('faculties').doc(courseData.facultyId).get();

      // Get institution details if faculty exists
      let institutionDoc = null;
      if (facultyDoc.exists) {
        institutionDoc = await db.collection('institutions').doc(facultyDoc.data().institutionId).get();
      }

      courses.push({
        id: doc.id,
        ...courseData,
        faculty: facultyDoc.exists ? facultyDoc.data() : null,
        institution: institutionDoc && institutionDoc.exists ? institutionDoc.data() : null
      });
    }

    res.json(courses);
  } catch (error) {
    console.error('Error getting courses:', error);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
};

// Get course details
const getCourseDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const courseDoc = await db.collection('courses').doc(id).get();

    if (!courseDoc.exists) {
      return res.status(404).json({ error: 'Course not found' });
    }

    const courseData = courseDoc.data();

    // Get faculty and institution details
    const facultyDoc = await db.collection('faculties').doc(courseData.facultyId).get();
    const institutionDoc = await db.collection('institutions')
      .doc(facultyDoc.exists ? facultyDoc.data().institutionId : null).get();

    const course = {
      id: courseDoc.id,
      ...courseData,
      faculty: facultyDoc.exists ? facultyDoc.data() : null,
      institution: institutionDoc.exists ? institutionDoc.data() : null
    };

    res.json(course);
  } catch (error) {
    console.error('Error getting course details:', error);
    res.status(500).json({ error: 'Failed to fetch course details' });
  }
};

// Submit course application
const submitApplication = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { courseId, institutionId } = req.body;

    // Get student profile to check qualifications
    const userDoc = await db.collection('users').doc(userId).get();
    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }
    const studentData = userDoc.data();

    // Get course details to check qualification requirements
    const courseDoc = await db.collection('courses').doc(courseId).get();
    if (!courseDoc.exists) {
      return res.status(404).json({ error: 'Course not found' });
    }
    const courseData = courseDoc.data();

    // Check if student meets qualification requirements
    if (courseData.qualification && studentData.qualifications) {
      const requiredQualifications = courseData.qualification.toLowerCase();
      const studentQualifications = studentData.qualifications.toLowerCase();
      if (!studentQualifications.includes(requiredQualifications)) {
        return res.status(400).json({ error: 'You do not meet the qualification requirements for this course' });
      }
    }

    // Check application limit (max 2 courses per institution)
    const institutionApplicationsRef = db.collection('applications')
      .where('studentId', '==', userId)
      .where('institutionId', '==', institutionId);

    const institutionSnapshot = await institutionApplicationsRef.get();

    if (institutionSnapshot.size >= 2) {
      return res.status(400).json({ error: 'You can only apply to a maximum of 2 courses per institution' });
    }

    // Check if student has already been admitted to another course at this institution
    const admittedApplicationsRef = db.collection('applications')
      .where('studentId', '==', userId)
      .where('institutionId', '==', institutionId)
      .where('status', '==', 'admitted');

    const admittedSnapshot = await admittedApplicationsRef.get();

    if (!admittedSnapshot.empty) {
      return res.status(400).json({ error: 'You have already been admitted to a course at this institution' });
    }

    const applicationData = {
      studentId: userId,
      courseId,
      institutionId,
      status: 'pending',
      admissionPublished: false,
      submittedAt: new Date(),
      updatedAt: new Date()
    };

    const docRef = await db.collection('applications').add(applicationData);
    res.status(201).json({ id: docRef.id, ...applicationData });
  } catch (error) {
    console.error('Error submitting application:', error);
    res.status(500).json({ error: 'Failed to submit application' });
  }
};

// Get student's applications
const getMyApplications = async (req, res) => {
  try {
    const userId = req.user.uid;
    const applicationsRef = db.collection('applications').where('studentId', '==', userId);
    const snapshot = await applicationsRef.get();
    const applications = [];

    for (const doc of snapshot.docs) {
      const applicationData = doc.data();

      // Get course, faculty, and institution details
      const courseDoc = await db.collection('courses').doc(applicationData.courseId).get();
      let faculty = null;
      let institution = null;

      if (courseDoc.exists) {
        const courseData = courseDoc.data();
        const facultyDoc = await db.collection('faculties').doc(courseData.facultyId).get();

        if (facultyDoc.exists) {
          faculty = facultyDoc.data();
          const institutionDoc = await db.collection('institutions').doc(faculty.institutionId).get();
          institution = institutionDoc.exists ? institutionDoc.data() : null;
        }
      }

      applications.push({
        id: doc.id,
        ...applicationData,
        course: courseDoc.exists ? courseDoc.data() : null,
        faculty,
        institution
      });
    }

    res.json(applications);
  } catch (error) {
    console.error('Error getting applications:', error);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
};

// Withdraw application
const withdrawApplication = async (req, res) => {
  try {
    const { id } = req.params;
    const userId = req.user.uid;

    // Verify the application belongs to the student
    const applicationDoc = await db.collection('applications').doc(id).get();

    if (!applicationDoc.exists) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const applicationData = applicationDoc.data();

    if (applicationData.studentId !== userId) {
      return res.status(403).json({ error: 'Access denied' });
    }

    await db.collection('applications').doc(id).delete();
    res.json({ message: 'Application withdrawn successfully' });
  } catch (error) {
    console.error('Error withdrawing application:', error);
    res.status(500).json({ error: 'Failed to withdraw application' });
  }
};

// Get admission results
const getAdmissionResults = async (req, res) => {
  try {
    const userId = req.user.uid;
    const applicationsRef = db.collection('applications')
      .where('studentId', '==', userId)
      .where('admissionPublished', '==', true);

    const snapshot = await applicationsRef.get();
    const results = [];

    for (const doc of snapshot.docs) {
      const applicationData = doc.data();

      // Get course, faculty, and institution details
      const courseDoc = await db.collection('courses').doc(applicationData.courseId).get();
      let faculty = null;
      let institution = null;

      if (courseDoc.exists) {
        const courseData = courseDoc.data();
        const facultyDoc = await db.collection('faculties').doc(courseData.facultyId).get();

        if (facultyDoc.exists) {
          faculty = facultyDoc.data();
          const institutionDoc = await db.collection('institutions').doc(faculty.institutionId).get();
          institution = institutionDoc.exists ? institutionDoc.data() : null;
        }
      }

      results.push({
        id: doc.id,
        ...applicationData,
        course: courseDoc.exists ? courseDoc.data() : null,
        faculty,
        institution
      });
    }

    res.json(results);
  } catch (error) {
    console.error('Error getting admission results:', error);
    res.status(500).json({ error: 'Failed to fetch admission results' });
  }
};

// Select admission
const selectAdmission = async (req, res) => {
  try {
    const { applicationId } = req.params;
    const userId = req.user.uid;

    // Verify the application belongs to the student and is admitted
    const applicationDoc = await db.collection('applications').doc(applicationId).get();

    if (!applicationDoc.exists) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const applicationData = applicationDoc.data();

    if (applicationData.studentId !== userId || applicationData.status !== 'admitted') {
      return res.status(403).json({ error: 'Access denied or invalid status' });
    }

    // Mark this admission as selected
    await db.collection('applications').doc(applicationId).update({
      selected: true,
      updatedAt: new Date()
    });

    // Remove student from other institutions' applications
    const otherApplicationsRef = db.collection('applications')
      .where('studentId', '==', userId)
      .where('institutionId', '!=', applicationData.institutionId)
      .where('status', '==', 'admitted');

    const otherSnapshot = await otherApplicationsRef.get();

    const batch = db.batch();
    otherSnapshot.forEach(doc => {
      batch.update(doc.ref, {
        status: 'withdrawn',
        selected: false,
        updatedAt: new Date()
      });
    });

    // Promote first student from waitlist for the selected course
    const waitlistRef = db.collection('applications')
      .where('courseId', '==', applicationData.courseId)
      .where('status', '==', 'waitlisted')
      .orderBy('submittedAt', 'asc')
      .limit(1);

    const waitlistSnapshot = await waitlistRef.get();

    if (!waitlistSnapshot.empty) {
      const waitlistDoc = waitlistSnapshot.docs[0];
      batch.update(waitlistDoc.ref, {
        status: 'admitted',
        updatedAt: new Date()
      });
    }

    await batch.commit();

    res.json({ message: 'Admission selected successfully' });
  } catch (error) {
    console.error('Error selecting admission:', error);
    res.status(500).json({ error: 'Failed to select admission' });
  }
};

// Analyze transcript to extract qualifications
const analyzeTranscript = async (transcriptUrl) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const pdfParse = require('pdf-parse');

    let transcriptText = '';

    // Check if transcriptUrl is a local file path or URL
    if (transcriptUrl && transcriptUrl.startsWith('http')) {
      // For URLs, we'll use mock data for now
      // In production, you would download the file first
      console.log('Transcript URL detected, using mock analysis for:', transcriptUrl);
    } else if (transcriptUrl) {
      // Assume it's a local file path
      const transcriptPath = path.resolve(__dirname, '../uploads/transcripts', transcriptUrl);

      if (fs.existsSync(transcriptPath)) {
        const fileExtension = path.extname(transcriptPath).toLowerCase();

        if (fileExtension === '.txt') {
          // Read text file directly
          transcriptText = fs.readFileSync(transcriptPath, 'utf8');
          console.log('Transcript parsed successfully from text file:', transcriptPath);
        } else if (fileExtension === '.pdf') {
          // Parse PDF file
          const dataBuffer = fs.readFileSync(transcriptPath);
          const data = await pdfParse(dataBuffer);
          transcriptText = data.text;
          console.log('Transcript parsed successfully from PDF file:', transcriptPath);
        } else {
          console.log('Unsupported file type:', fileExtension);
        }
      } else {
        console.log('Transcript file not found at:', transcriptPath);
      }
    }

    // Extract qualifications from transcript text
    const qualifications = extractQualificationsFromText(transcriptText);

    // Calculate GPA from transcript
    const gpa = calculateGPAFromText(transcriptText);

    return {
      qualifications: qualifications,
      gpa: gpa,
      subjects: qualifications,
      rawText: transcriptText.substring(0, 500) // Store first 500 chars for debugging
    };
  } catch (error) {
    console.error('Error analyzing transcript:', error);
    // Fallback to mock data
    return {
      qualifications: ['Mathematics', 'English', 'Science'],
      gpa: 3.0,
      subjects: ['Mathematics', 'English', 'Science'],
      rawText: 'Error parsing transcript'
    };
  }
};

// Extract qualifications from transcript text
const extractQualificationsFromText = (text) => {
  const qualifications = [];
  const subjectPatterns = [
    /mathematics|maths|math/gi,
    /english|literature/gi,
    /science|physics|chemistry|biology/gi,
    /physics/gi,
    /chemistry/gi,
    /biology/gi,
    /geography/gi,
    /history/gi,
    /economics/gi,
    /accounting/gi,
    /business studies/gi,
    /computer science|ict|information technology/gi,
    /art|design/gi,
    /music/gi,
    /physical education|pe/gi,
    /religious education|re/gi,
    /french|german|spanish/gi,
    /sesotho/gi
  ];

  subjectPatterns.forEach(pattern => {
    if (pattern.test(text)) {
      // Extract the matched subject name
      const match = text.match(pattern);
      if (match) {
        const subject = match[0].charAt(0).toUpperCase() + match[0].slice(1).toLowerCase();
        if (!qualifications.includes(subject)) {
          qualifications.push(subject);
        }
      }
    }
  });

  // If no subjects found, return default Lesotho high school subjects
  if (qualifications.length === 0) {
    return [
      'Mathematics',
      'English',
      'Science',
      'Biology',
      'Physics',
      'Chemistry',
      'Geography',
      'History',
      'Economics',
      'Accounting'
    ];
  }

  return qualifications;
};

// Calculate GPA from transcript text
const calculateGPAFromText = (text) => {
  // Look for GPA patterns in the text
  const gpaPatterns = [
    /gpa[:\s]*([0-9]+\.?[0-9]*)/gi,
    /grade point average[:\s]*([0-9]+\.?[0-9]*)/gi,
    /overall grade[:\s]*([0-9]+\.?[0-9]*)/gi
  ];

  for (const pattern of gpaPatterns) {
    const match = text.match(pattern);
    if (match && match[1]) {
      const gpa = parseFloat(match[1]);
      if (gpa >= 0 && gpa <= 5) {
        return gpa;
      }
    }
  }

  // Look for grade patterns in table format (like Leseli's transcript)
  // Pattern: Course  Grade   Credits (with multiple spaces)
  const tableRows = text.split('\n');
  let totalPoints = 0;
  let subjectCount = 0;

  for (const row of tableRows) {
    // Skip header row and empty rows
    if (row.includes('Course') && row.includes('Grade') && row.includes('Credits') || row.trim() === '') continue;

    // Parse tab-separated values (since the transcript uses tabs)
    const columns = row.split('\t');
    if (columns.length >= 2) {
      const grade = columns[1].trim().toUpperCase();
      let points = 0;

      // Handle grades with + modifier
      const baseGrade = grade.charAt(0);
      const modifier = grade.charAt(1);

      switch (baseGrade) {
        case 'A':
          points = 4.0;
          if (modifier === '+') points = 4.5;
          break;
        case 'B':
          points = 3.0;
          if (modifier === '+') points = 3.5;
          break;
        case 'C':
          points = 2.0;
          if (modifier === '+') points = 2.5;
          break;
        case 'D':
          points = 1.0;
          if (modifier === '+') points = 1.5;
          break;
        case 'E': points = 0.5; break;
        case 'F': points = 0.0; break;
      }

      if (points >= 0) {
        totalPoints += points;
        subjectCount++;
      }
    }
  }

  // If table parsing found grades, use that
  if (subjectCount > 0) {
    const calculatedGPA = totalPoints / subjectCount;
    return parseFloat(calculatedGPA.toFixed(2));
  }

  // Fallback to old pattern matching
  const gradePatterns = [
    /grade[:\s]*([A-F])/gi,
    /([A-F])[\s]*grade/gi
  ];

  totalPoints = 0;
  subjectCount = 0;

  for (const pattern of gradePatterns) {
    const matches = text.match(pattern);
    if (matches) {
      matches.forEach(match => {
        const grade = match.replace(/grade[:\s]*/gi, '').trim().charAt(0).toUpperCase();
        let points = 0;

        switch (grade) {
          case 'A': points = 4.0; break;
          case 'B': points = 3.0; break;
          case 'C': points = 2.0; break;
          case 'D': points = 1.0; break;
          case 'E': points = 0.5; break;
          case 'F': points = 0.0; break;
        }

        totalPoints += points;
        subjectCount++;
      });
    }
  }

  if (subjectCount > 0) {
    const calculatedGPA = totalPoints / subjectCount;
    return parseFloat(calculatedGPA.toFixed(2));
  }

  // Default GPA if nothing found
  return parseFloat((Math.random() * 2 + 2.5).toFixed(2)); // Random GPA between 2.5-4.5
};

// Get eligible courses based on transcript
const getEligibleCourses = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();

    if (!userData.transcriptUrl) {
      return res.status(400).json({ error: 'No transcript uploaded' });
    }

    // Analyze transcript
    const transcriptAnalysis = await analyzeTranscript(userData.transcriptUrl);

    // Get all active courses
    const coursesRef = db.collection('courses').where('status', '==', 'active');
    const coursesSnapshot = await coursesRef.get();
    const eligibleCourses = [];

    for (const courseDoc of coursesSnapshot.docs) {
      const courseData = courseDoc.data();

      // Check qualification requirements
      let isEligible = true;
      if (courseData.qualification) {
        const requiredQuals = courseData.qualification.toLowerCase().split(',');
        const studentQuals = transcriptAnalysis.qualifications.map(q => q.toLowerCase());

        // Check if student has required qualifications
        for (const reqQual of requiredQuals) {
          const hasQual = studentQuals.some(qual => qual.includes(reqQual.trim()));
          if (!hasQual) {
            isEligible = false;
            break;
          }
        }
      }

      // Check GPA requirement (assume minimum 2.5 GPA for eligibility)
      if (transcriptAnalysis.gpa < 2.5) {
        isEligible = false;
      }

      if (isEligible) {
        // Get faculty and institution details
        const facultyDoc = await db.collection('faculties').doc(courseData.facultyId).get();
        let institution = null;

        if (facultyDoc.exists) {
          const institutionDoc = await db.collection('institutions').doc(facultyDoc.data().institutionId).get();
          institution = institutionDoc.exists ? institutionDoc.data() : null;
        }

        eligibleCourses.push({
          id: courseDoc.id,
          ...courseData,
          faculty: facultyDoc.exists ? facultyDoc.data() : null,
          institution: institution
        });
      }
    }

    // Return top 2 eligible courses
    const topCourses = eligibleCourses.slice(0, 2);

    res.json({
      eligibleCourses: topCourses,
      transcriptAnalysis: transcriptAnalysis
    });
  } catch (error) {
    console.error('Error getting eligible courses:', error);
    res.status(500).json({ error: 'Failed to get eligible courses' });
  }
};

// Upload transcript
const uploadTranscript = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { fileUrl } = req.body;

    // Analyze transcript upon upload
    const transcriptAnalysis = await analyzeTranscript(fileUrl);

    await db.collection('users').doc(userId).update({
      transcriptUrl: fileUrl,
      transcriptAnalysis: transcriptAnalysis,
      updatedAt: new Date()
    });

    // After upload, notify student about top matching jobs
    try {
      const { scoreStudentForJob } = require('./companyController');
      const jobsRef = db.collection('jobPostings').where('status', '==', 'active');
      const jobsSnapshot = await jobsRef.get();
      const matches = [];
      for (const jobDoc of jobsSnapshot.docs) {
        const jobData = jobDoc.data();
        // fetch minimal student doc
        const userDoc = await db.collection('users').doc(userId).get();
        const studentData = userDoc.data() || {};
        const score = scoreStudentForJob({
          ...studentData,
          transcriptAnalysis
        }, jobData);
        if (score >= 0.6) {
          matches.push({ id: jobDoc.id, score, title: jobData.title });
        }
      }
      matches.sort((a, b) => b.score - a.score);
      const top = matches.slice(0, 3);
      if (top.length > 0) {
        const batch = db.batch();
        top.forEach((m) => {
          const notifRef = db.collection('notifications').doc();
          batch.set(notifRef, {
            userId,
            type: 'job_recommendation',
            jobId: m.id,
            title: `Job match found: ${m.title}`,
            message: 'We found a job that matches your updated transcript.',
            matchScore: m.score,
            createdAt: new Date(),
            read: false
          });
        });
        await batch.commit();
      }
    } catch (notifyErr) {
      console.error('Error notifying student after transcript upload:', notifyErr);
    }

    res.json({
      message: 'Transcript uploaded and analyzed successfully',
      transcriptAnalysis: transcriptAnalysis
    });
  } catch (error) {
    console.error('Error uploading transcript:', error);
    res.status(500).json({ error: 'Failed to upload transcript' });
  }
};

// Upload certificates
const uploadCertificates = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { fileUrls } = req.body;

    await db.collection('users').doc(userId).update({
      certificateUrls: fileUrls,
      updatedAt: new Date()
    });

    res.json({ message: 'Certificates uploaded successfully' });
  } catch (error) {
    console.error('Error uploading certificates:', error);
    res.status(500).json({ error: 'Failed to upload certificates' });
  }
};

// Get student's documents
const getMyDocuments = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();

    res.json({
      transcriptUrl: userData.transcriptUrl || null,
      certificateUrls: userData.certificateUrls || []
    });
  } catch (error) {
    console.error('Error getting documents:', error);
    res.status(500).json({ error: 'Failed to fetch documents' });
  }
};

// Get job postings
const getJobPostings = async (req, res) => {
  try {
    const userId = req.user.uid;
    const jobsRef = db.collection('jobPostings').where('status', '==', 'active');
    const snapshot = await jobsRef.get();
    const jobs = [];

    for (const doc of snapshot.docs) {
      const jobData = doc.data();

      // Get company details
      const companyDoc = await db.collection('companies').doc(jobData.companyId).get();

      jobs.push({
        id: doc.id,
        ...jobData,
        company: companyDoc.exists ? companyDoc.data() : null
      });
    }

    // Get matching jobs based on transcript analysis
    const { getMatchingJobsForStudent } = require('./companyController');
    const matchingJobs = await getMatchingJobsForStudent(userId);

    res.json({
      allJobs: jobs,
      matchingJobs: matchingJobs
    });
  } catch (error) {
    console.error('Error getting job postings:', error);
    res.status(500).json({ error: 'Failed to fetch job postings' });
  }
};

// Get job details
const getJobDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const jobDoc = await db.collection('jobPostings').doc(id).get();

    if (!jobDoc.exists) {
      return res.status(404).json({ error: 'Job not found' });
    }

    const jobData = jobDoc.data();

    // Get company details
    const companyDoc = await db.collection('companies').doc(jobData.companyId).get();

    const job = {
      id: jobDoc.id,
      ...jobData,
      company: companyDoc.exists ? companyDoc.data() : null
    };

    res.json(job);
  } catch (error) {
    console.error('Error getting job details:', error);
    res.status(500).json({ error: 'Failed to fetch job details' });
  }
};

// Apply for job
const applyForJob = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { id } = req.params;

    // Check if already applied
    const existingApplicationRef = db.collection('jobApplications')
      .where('studentId', '==', userId)
      .where('jobId', '==', id);

    const existingSnapshot = await existingApplicationRef.get();

    if (!existingSnapshot.empty) {
      return res.status(400).json({ error: 'You have already applied for this job' });
    }

    const applicationData = {
      studentId: userId,
      jobId: id,
      status: 'pending',
      appliedAt: new Date(),
      updatedAt: new Date()
    };

    const docRef = await db.collection('jobApplications').add(applicationData);
    res.status(201).json({ id: docRef.id, ...applicationData });
  } catch (error) {
    console.error('Error applying for job:', error);
    res.status(500).json({ error: 'Failed to apply for job' });
  }
};

// Get student's job applications
const getMyJobApplications = async (req, res) => {
  try {
    const userId = req.user.uid;
    const applicationsRef = db.collection('jobApplications').where('studentId', '==', userId);
    const snapshot = await applicationsRef.get();
    const applications = [];

    for (const doc of snapshot.docs) {
      const applicationData = doc.data();

      // Get job and company details
      const jobDoc = await db.collection('jobPostings').doc(applicationData.jobId).get();
      let company = null;

      if (jobDoc.exists) {
        const jobData = jobDoc.data();
        const companyDoc = await db.collection('companies').doc(jobData.companyId).get();
        company = companyDoc.exists ? companyDoc.data() : null;
      }

      applications.push({
        id: doc.id,
        ...applicationData,
        job: jobDoc.exists ? jobDoc.data() : null,
        company
      });
    }

    res.json(applications);
  } catch (error) {
    console.error('Error getting job applications:', error);
    res.status(500).json({ error: 'Failed to fetch job applications' });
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

// Update graduation status
const updateGraduationStatus = async (req, res) => {
  try {
    const userId = req.user.uid;
    const { graduated, graduationDate } = req.body;

    await db.collection('users').doc(userId).update({
      graduated,
      graduationDate: graduationDate ? new Date(graduationDate) : null,
      updatedAt: new Date()
    });

    res.json({ message: 'Graduation status updated successfully' });
  } catch (error) {
    console.error('Error updating graduation status:', error);
    res.status(500).json({ error: 'Failed to update graduation status' });
  }
};

// Get available prospectuses
const getProspectuses = async (req, res) => {
  try {
    const fs = require('fs');
    const path = require('path');
    const prospectusesDir = path.join(__dirname, '../uploads/prospectuses');

    if (!fs.existsSync(prospectusesDir)) {
      return res.json([]);
    }

    const files = fs.readdirSync(prospectusesDir);
    const prospectuses = files
      .filter(file => file.endsWith('.pdf'))
      .map(file => {
        const filePath = path.join(prospectusesDir, file);
        const stats = fs.statSync(filePath);

        // Extract university name from filename (e.g., "botho_prospectus.pdf" -> "Botho University")
        const name = file.replace(/_prospectus\.pdf$/, '').replace(/_/g, ' ')
          .split(' ')
          .map(word => word.charAt(0).toUpperCase() + word.slice(1))
          .join(' ');

        return {
          filename: file,
          name: name + ' Prospectus',
          size: stats.size,
          uploadedAt: stats.mtime
        };
      });

    res.json(prospectuses);
  } catch (error) {
    console.error('Error getting prospectuses:', error);
    res.status(500).json({ error: 'Failed to fetch prospectuses' });
  }
};

// Download prospectus
const downloadProspectus = async (req, res) => {
  try {
    const { filename } = req.params;
    const fs = require('fs');
    const path = require('path');
    const filePath = path.join(__dirname, '../uploads/prospectuses', filename);

    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ error: 'Prospectus not found' });
    }

    // Set headers for PDF download
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);

    // Stream the file
    const fileStream = fs.createReadStream(filePath);
    fileStream.pipe(res);
  } catch (error) {
    console.error('Error downloading prospectus:', error);
    res.status(500).json({ error: 'Failed to download prospectus' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getInstitutions,
  getAvailableCourses,
  getCourseDetails,
  submitApplication,
  getMyApplications,
  withdrawApplication,
  getAdmissionResults,
  selectAdmission,
  analyzeTranscript,
  getEligibleCourses,
  uploadTranscript,
  uploadCertificates,
  getMyDocuments,
  getJobPostings,
  getJobDetails,
  applyForJob,
  getMyJobApplications,
  getNotifications,
  markNotificationRead,
  updateGraduationStatus,
  getProspectuses,
  downloadProspectus
};
