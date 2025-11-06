const { db } = require('../config/firebase');

// Get all institutions
const getAllInstitutions = async (req, res) => {
  try {
    const institutionsRef = db.collection('institutions');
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

// Create new institution
const createInstitution = async (req, res) => {
  try {
    const { name, description, location, contactEmail, website } = req.body;

    const institutionData = {
      name,
      description,
      location,
      contactEmail,
      website,
      status: 'active',
      createdAt: new Date(),
      updatedAt: new Date()
    };

    const docRef = await db.collection('institutions').add(institutionData);
    res.status(201).json({ id: docRef.id, ...institutionData });
  } catch (error) {
    console.error('Error creating institution:', error);
    res.status(500).json({ error: 'Failed to create institution' });
  }
};

// Update institution
const updateInstitution = async (req, res) => {
  try {
    const { id } = req.params;
    const updateData = { ...req.body, updatedAt: new Date() };

    await db.collection('institutions').doc(id).update(updateData);
    res.json({ id, ...updateData });
  } catch (error) {
    console.error('Error updating institution:', error);
    res.status(500).json({ error: 'Failed to update institution' });
  }
};

// Delete institution
const deleteInstitution = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection('institutions').doc(id).delete();
    res.json({ message: 'Institution deleted successfully' });
  } catch (error) {
    console.error('Error deleting institution:', error);
    res.status(500).json({ error: 'Failed to delete institution' });
  }
};

// Get all faculties
const getAllFaculties = async (req, res) => {
  try {
    const facultiesRef = db.collection('faculties');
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
    const { name, description, institutionId, deanEmail } = req.body;

    const facultyData = {
      name,
      description,
      institutionId,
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
    res.json({ id, ...updateData });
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

// Get all courses
const getAllCourses = async (req, res) => {
  try {
    const coursesRef = db.collection('courses');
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
    const { name, description, facultyId, duration, qualification, fees } = req.body;

    const courseData = {
      name,
      description,
      facultyId,
      duration,
      qualification,
      fees,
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
    res.json({ id, ...updateData });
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

// Get all companies
const getAllCompanies = async (req, res) => {
  try {
    const companiesRef = db.collection('companies');
    const snapshot = await companiesRef.get();
    const companies = [];

    snapshot.forEach(doc => {
      companies.push({ id: doc.id, ...doc.data() });
    });

    res.json(companies);
  } catch (error) {
    console.error('Error getting companies:', error);
    res.status(500).json({ error: 'Failed to fetch companies' });
  }
};

// Update company status
const updateCompanyStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await db.collection('companies').doc(id).update({
      status,
      updatedAt: new Date()
    });

    res.json({ message: 'Company status updated successfully' });
  } catch (error) {
    console.error('Error updating company status:', error);
    res.status(500).json({ error: 'Failed to update company status' });
  }
};

// Delete company
const deleteCompany = async (req, res) => {
  try {
    const { id } = req.params;
    await db.collection('companies').doc(id).delete();
    res.json({ message: 'Company deleted successfully' });
  } catch (error) {
    console.error('Error deleting company:', error);
    res.status(500).json({ error: 'Failed to delete company' });
  }
};

// Publish admissions
const publishAdmissions = async (req, res) => {
  try {
    const { institutionId } = req.body;

    // Update admission status for all applications of the institution
    const applicationsRef = db.collection('applications')
      .where('institutionId', '==', institutionId);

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
    const applicationsRef = db.collection('applications');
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

// Get all users
const getAllUsers = async (req, res) => {
  try {
    const usersRef = db.collection('users');
    const snapshot = await usersRef.get();
    const users = [];

    snapshot.forEach(doc => {
      users.push({ id: doc.id, ...doc.data() });
    });

    res.json(users);
  } catch (error) {
    console.error('Error getting users:', error);
    res.status(500).json({ error: 'Failed to fetch users' });
  }
};

// Update user status
const updateUserStatus = async (req, res) => {
  try {
    const { id } = req.params;
    const { status } = req.body;

    await db.collection('users').doc(id).update({
      status,
      updatedAt: new Date()
    });

    res.json({ message: 'User status updated successfully' });
  } catch (error) {
    console.error('Error updating user status:', error);
    res.status(500).json({ error: 'Failed to update user status' });
  }
};

// Get overview report
const getOverviewReport = async (req, res) => {
  try {
    const [institutions, faculties, courses, companies, users] = await Promise.all([
      db.collection('institutions').get(),
      db.collection('faculties').get(),
      db.collection('courses').get(),
      db.collection('companies').get(),
      db.collection('users').get()
    ]);

    res.json({
      institutions: institutions.size,
      faculties: faculties.size,
      courses: courses.size,
      companies: companies.size,
      users: users.size
    });
  } catch (error) {
    console.error('Error getting overview report:', error);
    res.status(500).json({ error: 'Failed to fetch overview report' });
  }
};

// Get institution report
const getInstitutionReport = async (req, res) => {
  try {
    const institutionsRef = db.collection('institutions');
    const snapshot = await institutionsRef.get();
    const institutions = [];

    for (const doc of snapshot.docs) {
      const institutionData = doc.data();

      // Get faculties count
      const facultiesSnapshot = await db.collection('faculties')
        .where('institutionId', '==', doc.id).get();

      // Get courses count
      const coursesSnapshot = await db.collection('courses')
        .where('facultyId', 'in', facultiesSnapshot.docs.map(f => f.id)).get();

      institutions.push({
        id: doc.id,
        ...institutionData,
        facultiesCount: facultiesSnapshot.size,
        coursesCount: coursesSnapshot.size
      });
    }

    res.json(institutions);
  } catch (error) {
    console.error('Error getting institution report:', error);
    res.status(500).json({ error: 'Failed to fetch institution report' });
  }
};

// Get student report
const getStudentReport = async (req, res) => {
  try {
    const usersRef = db.collection('users').where('role', '==', 'student');
    const snapshot = await usersRef.get();
    const students = [];

    snapshot.forEach(doc => {
      students.push({ id: doc.id, ...doc.data() });
    });

    res.json(students);
  } catch (error) {
    console.error('Error getting student report:', error);
    res.status(500).json({ error: 'Failed to fetch student report' });
  }
};

// Get company report
const getCompanyReport = async (req, res) => {
  try {
    const companiesRef = db.collection('companies');
    const snapshot = await companiesRef.get();
    const companies = [];

    for (const doc of snapshot.docs) {
      const companyData = doc.data();

      // Get job postings count
      const jobsSnapshot = await db.collection('jobPostings')
        .where('companyId', '==', doc.id).get();

      companies.push({
        id: doc.id,
        ...companyData,
        jobPostingsCount: jobsSnapshot.size
      });
    }

    res.json(companies);
  } catch (error) {
    console.error('Error getting company report:', error);
    res.status(500).json({ error: 'Failed to fetch company report' });
  }
};

module.exports = {
  getAllInstitutions,
  createInstitution,
  updateInstitution,
  deleteInstitution,
  getAllFaculties,
  createFaculty,
  updateFaculty,
  deleteFaculty,
  getAllCourses,
  createCourse,
  updateCourse,
  deleteCourse,
  getAllCompanies,
  updateCompanyStatus,
  deleteCompany,
  publishAdmissions,
  getAdmissionStats,
  getAllUsers,
  updateUserStatus,
  getOverviewReport,
  getInstitutionReport,
  getStudentReport,
  getCompanyReport
};
