const { db } = require('../config/firebase');

// Get institute profile
const getProfile = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();
    const institutionDoc = await db.collection('institutions').doc(userData.institutionId).get();

    if (!institutionDoc.exists) {
      return res.status(404).json({ error: 'Institution not found' });
    }

    res.json({ id: institutionDoc.id, ...institutionDoc.data() });
  } catch (error) {
    console.error('Error getting profile:', error);
    res.status(500).json({ error: 'Failed to fetch profile' });
  }
};

// Update institute profile
const updateProfile = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();
    const updateData = { ...req.body, updatedAt: new Date() };

    await db.collection('institutions').doc(userData.institutionId).update(updateData);

    res.json({ message: 'Profile updated successfully' });
  } catch (error) {
    console.error('Error updating profile:', error);
    res.status(500).json({ error: 'Failed to update profile' });
  }
};

// Get faculties for the institute
const getFaculties = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();
    const facultiesRef = db.collection('faculties').where('institutionId', '==', userData.institutionId);
    const snapshot = await facultiesRef.get();
    const faculties = [];

    snapshot.forEach(doc => {
      faculties.push({ id: doc.id, ...doc.data() });
    });

    res.json(faculties);
  } catch (error) {
    console.error('Error getting faculties:', error);
    res.status(500).json({ error: 'Failed to fetch faculties' });
  }
};

// Create faculty
const createFaculty = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();
    const { name, description, deanEmail } = req.body;

    const facultyData = {
      name,
      description,
      institutionId: userData.institutionId,
      deanEmail,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const docRef = await db.collection('faculties').add(facultyData);
    res.status(201).json({ id: docRef.id, ...facultyData });
  } catch (error) {
    console.error('Error creating faculty:', error);
    res.status(500).json({ error: 'Failed to create faculty' });
  }
};

// Update faculty
const updateFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body, updatedAt: new Date() };

    await db.collection('faculties').doc(id).update(updateData);
    res.json({ message: 'Faculty updated successfully' });
  } catch (error) {
    console.error('Error updating faculty:', error);
    res.status(500).json({ error: 'Failed to update faculty' });
  }
};

// Delete faculty
const deleteFaculty = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection('faculties').doc(id).delete();
    res.json({ message: 'Faculty deleted successfully' });
  } catch (error) {
    console.error('Error deleting faculty:', error);
    res.status(500).json({ error: 'Failed to delete faculty' });
  }
};

// Get courses for the institute
const getCourses = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();

    // Get all faculties for this institution
    const facultiesRef = db.collection('faculties').where('institutionId', '==', userData.institutionId);
    const facultiesSnapshot = await facultiesRef.get();
    const facultyIds = facultiesSnapshot.docs.map(doc => doc.id);

    if (facultyIds.length === 0) {
      return res.json([]);
    }

    // Get courses for these faculties
    const coursesRef = db.collection('courses').where('facultyId', 'in', facultyIds);
    const snapshot = await coursesRef.get();
    const courses = [];

    snapshot.forEach(doc => {
      courses.push({ id: doc.id, ...doc.data() });
    });

    res.json(courses);
  } catch (error) {
    console.error('Error getting courses:', error);
    res.status(500).json({ error: 'Failed to fetch courses' });
  }
};

// Create course
const createCourse = async (req, res) => {
  try {
    const { name, description, facultyId, duration, qualification, fees, capacity } = req.body;

    // Get faculty to determine institutionId
    const facultyDoc = await db.collection('faculties').doc(facultyId).get();
    if (!facultyDoc.exists) {
      return res.status(404).json({ error: 'Faculty not found' });
    }

    const facultyData = facultyDoc.data();

    const courseData = {
      name,
      description,
      facultyId,
      institutionId: facultyData.institutionId,
      duration,
      qualification,
      fees,
      capacity,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const docRef = await db.collection('courses').add(courseData);
    res.status(201).json({ id: docRef.id, ...courseData });
  } catch (error) {
    console.error('Error creating course:', error);
    res.status(500).json({ error: 'Failed to create course' });
  }
};

// Update course
const updateCourse = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body, updatedAt: new Date() };

    await db.collection('courses').doc(id).update(updateData);
    res.json({ message: 'Course updated successfully' });
  } catch (error) {
    console.error('Error updating course:', error);
    res.status(500).json({ error: 'Failed to update course' });
  }
};

// Delete course
const deleteCourse = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection('courses').doc(id).delete();
    res.json({ message: 'Course deleted successfully' });
  } catch (error) {
    console.error('Error deleting course:', error);
    res.status(500).json({ error: 'Failed to delete course' });
  }
};

// Get applications for the institute
const getApplications = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();
    const applicationsRef = db.collection('applications').where('institutionId', '==', userData.institutionId);
    const snapshot = await applicationsRef.get();
    const applications = [];

    for (const doc of snapshot.docs) {
      const applicationData = doc.data();

      // Get student details
      const studentDoc = await db.collection('users').doc(applicationData.studentId).get();
      const courseDoc = await db.collection('courses').doc(applicationData.courseId).get();

      applications.push({
        id: doc.id,
        ...applicationData,
        student: studentDoc.exists ? studentDoc.data() : null,
        course: courseDoc.exists ? courseDoc.data() : null
      });
    }

    res.json(applications);
  } catch (error) {
    console.error('Error getting applications:', error);
    res.status(500).json({ error: 'Failed to fetch applications' });
  }
};

// Get application details
const getApplicationDetails = async (req, res) => {
  try {
    const { id } = req.params;
    const applicationDoc = await db.collection('applications').doc(id).get();

    if (!applicationDoc.exists) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const applicationData = applicationDoc.data();

    // Get student and course details
    const [studentDoc, courseDoc] = await Promise.all([
      db.collection('users').doc(applicationData.studentId).get(),
      db.collection('courses').doc(applicationData.courseId).get()
    ]);

    const application = {
      id: applicationDoc.id,
      ...applicationData,
      student: studentDoc.exists ? studentDoc.data() : null,
      course: courseDoc.exists ? courseDoc.data() : null
    };

    res.json(application);
  } catch (error) {
    console.error('Error getting application details:', error);
    res.status(500).json({ error: 'Failed to fetch application details' });
  }
};

// Update application status
const updateApplicationStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    // Get the application to check current status and prevent multiple admissions
    const applicationDoc = await db.collection('applications').doc(id).get();

    if (!applicationDoc.exists) {
      return res.status(404).json({ error: 'Application not found' });
    }

    const applicationData = applicationDoc.data();

    // If trying to admit, check if student is already admitted to another course at this institution
    if (status === 'admitted') {
      const existingAdmissionsRef = db.collection('applications')
        .where('studentId', '==', applicationData.studentId)
        .where('institutionId', '==', applicationData.institutionId)
        .where('status', '==', 'admitted');

      const existingSnapshot = await existingAdmissionsRef.get();

      if (!existingSnapshot.empty) {
        return res.status(400).json({ error: 'Student is already admitted to another course at this institution' });
      }
    }

    await db.collection('applications').doc(id).update({
      status,
      updatedAt: new Date()
    });

    res.json({ message: 'Application status updated successfully' });
  } catch (error) {
    console.error('Error updating application status:', error);
    res.status(500).json({ error: 'Failed to update application status' });
  }
};

// Publish admissions
const publishAdmissions = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();

    // Update admission status for all applications of the institution
    const applicationsRef = db.collection('applications')
      .where('institutionId', '==', userData.institutionId);

    const snapshot = await applicationsRef.get();

    const batch = db.batch();
    snapshot.forEach(doc => {
      batch.update(doc.ref, {
        admissionPublished: true,
        updatedAt: new Date()
      });
    });

    await batch.commit();

    res.json({ message: 'Admissions published successfully' });
  } catch (error) {
    console.error('Error publishing admissions:', error);
    res.status(500).json({ error: 'Failed to publish admissions' });
  }
};

// Get admission stats
const getAdmissionStats = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();
    const applicationsRef = db.collection('applications')
      .where('institutionId', '==', userData.institutionId);

    const snapshot = await applicationsRef.get();

    let totalApplications = 0;
    let admitted = 0;
    let rejected = 0;
    let pending = 0;

    snapshot.forEach(doc => {
      const data = doc.data();
      totalApplications++;
      if (data.status === 'admitted') admitted++;
      else if (data.status === 'rejected') rejected++;
      else pending++;
    });

    res.json({
      totalApplications,
      admitted,
      rejected,
      pending
    });
  } catch (error) {
    console.error('Error getting admission stats:', error);
    res.status(500).json({ error: 'Failed to fetch admission stats' });
  }
};

// Get admitted students
const getAdmittedStudents = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();
    const applicationsRef = db.collection('applications')
      .where('institutionId', '==', userData.institutionId)
      .where('status', '==', 'admitted');

    const snapshot = await applicationsRef.get();
    const students = [];

    for (const doc of snapshot.docs) {
      const applicationData = doc.data();

      // Get student details
      const studentDoc = await db.collection('users').doc(applicationData.studentId).get();
      const courseDoc = await db.collection('courses').doc(applicationData.courseId).get();

      if (studentDoc.exists) {
        students.push({
          id: studentDoc.id,
          ...studentDoc.data(),
          course: courseDoc.exists ? courseDoc.data() : null,
          applicationId: doc.id
        });
      }
    }

    res.json(students);
  } catch (error) {
    console.error('Error getting admitted students:', error);
    res.status(500).json({ error: 'Failed to fetch admitted students' });
  }
};

// Update student status
const updateStudentStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await db.collection('users').doc(id).update({
      status,
      updatedAt: new Date()
    });

    res.json({ message: 'Student status updated successfully' });
  } catch (error) {
    console.error('Error updating student status:', error);
    res.status(500).json({ error: 'Failed to update student status' });
  }
};

// Get waitlist
const getWaitlist = async (req, res) => {
  try {
    const userId = req.user.uid;
    const userDoc = await db.collection('users').doc(userId).get();

    if (!userDoc.exists) {
      return res.status(404).json({ error: 'User not found' });
    }

    const userData = userDoc.data();
    const applicationsRef = db.collection('applications')
      .where('institutionId', '==', userData.institutionId)
      .where('status', '==', 'waitlisted');

    const snapshot = await applicationsRef.get();
    const waitlist = [];

    for (const doc of snapshot.docs) {
      const applicationData = doc.data();

      // Get student and course details
      const [studentDoc, courseDoc] = await Promise.all([
        db.collection('users').doc(applicationData.studentId).get(),
        db.collection('courses').doc(applicationData.courseId).get()
      ]);

      waitlist.push({
        id: doc.id,
        ...applicationData,
        student: studentDoc.exists ? studentDoc.data() : null,
        course: courseDoc.exists ? courseDoc.data() : null
      });
    }

    res.json(waitlist);
  } catch (error) {
    console.error('Error getting waitlist:', error);
    res.status(500).json({ error: 'Failed to fetch waitlist' });
  }
};

// Promote from waitlist
const promoteFromWaitlist = async (req, res) => {
  try {
    const { applicationId } = req.params;

    await db.collection('applications').doc(applicationId).update({
      status: 'admitted',
      updatedAt: new Date()
    });

    res.json({ message: 'Student promoted from waitlist successfully' });
  } catch (error) {
    console.error('Error promoting from waitlist:', error);
    res.status(500).json({ error: 'Failed to promote from waitlist' });
  }
};

module.exports = {
  getProfile,
  updateProfile,
  getFaculties,
  createFaculty,
  updateFaculty,
  deleteFaculty,
  getCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getApplications,
  getApplicationDetails,
  updateApplicationStatus,
  publishAdmissions,
  getAdmissionStats,
  getAdmittedStudents,
  updateStudentStatus,
  getWaitlist,
  promoteFromWaitlist
};
