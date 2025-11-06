require('dotenv').config({ path: './backend/.env' });
const { db } = require('../config/firebase');

// Function to create collections with initial data
async function createCollections() {
  try {
    console.log('Creating Firestore collections...');

    // Create Admins collection
    await db.collection('admins').doc('admin1').set({
      email: 'admin@careerplatform.com',
      name: 'System Administrator',
      role: 'admin',
      createdAt: new Date(),
      isActive: true
    });

    // Create Students collection (separate from users for detailed profiles)
    await db.collection('students').doc('student1').set({
      userId: 'I58Ux6qjVqQ5iewbXYhQoVE1QgL2', // Link to existing user
      email: 'student@example.com',
      name: 'John Doe',
      role: 'student',
      profile: {
        phone: '+266 12345678',
        address: 'Maseru, Lesotho',
        dateOfBirth: '2000-01-01',
        nationality: 'Lesotho'
      },
      academicInfo: {
        currentInstitution: null,
        gpa: 0,
        completedCourses: 0,
        totalCredits: 120
      },
      transcriptAnalysis: {
        gpa: 0,
        completedCourses: 0,
        skills: [],
        recommendations: []
      },
      applications: [],
      jobApplications: [],
      createdAt: new Date(),
      isActive: true
    });

    // Create Companies collection
    await db.collection('companies').doc('company1').set({
      userId: 'CTM7APJFEwPyglKTGdOVPd5rIv12', // Link to existing company user
      email: 'hr@techcorp.com',
      name: 'Tech Corp Lesotho',
      role: 'company',
      profile: {
        description: 'Leading technology company in Lesotho',
        industry: 'Technology',
        website: 'https://techcorp.ls',
        phone: '+266 87654321',
        address: 'Maseru, Lesotho',
        size: '51-200 employees'
      },
      jobs: [],
      createdAt: new Date(),
      isActive: true,
      verified: true
    });

    // Create Institutions collection with the 4 specified institutions
    const institutions = [
      {
        id: 'nul',
        name: 'National University of Lesotho',
        email: 'admin@nul.ls',
        profile: {
          description: 'Premier university in Lesotho offering comprehensive higher education programs',
          type: 'University',
          website: 'https://nul.ls',
          phone: '+266 22312600',
          address: 'Roma, Lesotho',
          accreditation: 'Government Accredited'
        }
      },
      {
        id: 'limkokwing',
        name: 'Limkokwing University of Creative Technology',
        email: 'admin@limkokwing.co.ls',
        profile: {
          description: 'Creative technology university focusing on innovation and entrepreneurship',
          type: 'University',
          website: 'https://limkokwing.co.ls',
          phone: '+266 22317777',
          address: 'Maseru, Lesotho',
          accreditation: 'Private Institution'
        }
      },
      {
        id: 'botho',
        name: 'Botho University',
        email: 'admin@botho.ac.bw',
        profile: {
          description: 'Modern university offering industry-relevant programs',
          type: 'University',
          website: 'https://botho.ac.bw',
          phone: '+267 361 0000',
          address: 'Gaborone, Botswana (Lesotho Campus)',
          accreditation: 'Private Institution'
        }
      },
      {
        id: 'lerotholi',
        name: 'Lerotholi Polytechnic',
        email: 'admin@lerotholi.ac.ls',
        profile: {
          description: 'Technical and vocational training institution',
          type: 'Polytechnic',
          website: 'https://lerotholi.ac.ls',
          phone: '+266 22310000',
          address: 'Maseru, Lesotho',
          accreditation: 'Government Accredited'
        }
      }
    ];

    for (const inst of institutions) {
      await db.collection('institutions').doc(inst.id).set({
        ...inst,
        role: 'institution',
        faculties: [],
        courses: [],
        admissions: [],
        applications: [],
        createdAt: new Date(),
        isActive: true,
        verified: true
      });
    }

    // Create Faculties collection
    const faculties = [
      {
        id: 'fba-nul',
        name: 'FACULTY OF BUSINESS AND ACCOUNTING (FBA)',
        institutionId: 'nul',
        description: 'Faculty offering business and accounting programs',
        deanEmail: 'dean.fba@nul.ls',
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'fba-botho',
        name: 'FACULTY OF BUSINESS AND ACCOUNTING (FBA)',
        institutionId: 'botho',
        description: 'Faculty offering business and accounting programs',
        deanEmail: 'dean.fba@botho.ac.bw',
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'fet-limkokwing',
        name: 'FACULTY OF ENGINEERING AND TECHNOLOGY (FET)',
        institutionId: 'limkokwing',
        description: 'Faculty offering engineering and technology programs',
        deanEmail: 'dean.fet@limkokwing.co.ls',
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'fet-lerotholi',
        name: 'FACULTY OF ENGINEERING AND TECHNOLOGY (FET)',
        institutionId: 'lerotholi',
        description: 'Faculty offering engineering and technology programs',
        deanEmail: 'dean.fet@lerotholi.ac.ls',
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      },
      {
        id: 'fhe-nul',
        name: 'FACULTY OF HEALTH AND EDUCATION (FHE)',
        institutionId: 'nul',
        description: 'Faculty offering health and education programs',
        deanEmail: 'dean.fhe@nul.ls',
        status: 'active',
        createdAt: new Date(),
        updatedAt: new Date()
      }
    ];

    for (const faculty of faculties) {
      await db.collection('faculties').doc(faculty.id).set(faculty);
    }

    // Create Courses collection with the requested courses
    const courses = [
      // FACULTY OF BUSINESS AND ACCOUNTING (FBA) - NUL
      {
        id: 'fba-nul-finance',
        name: 'Bachelor of commerce (BCom) in Finance',
        code: 'BCF101',
        facultyId: 'fba-nul',
        institutionId: 'nul',
        duration: '4 years',
        credits: 120,
        minGPA: 2.5,
        description: 'Comprehensive finance program covering financial management, investment analysis, and corporate finance',
        requirements: ['Mathematics A-Level', 'English proficiency'],
        qualification: 'Mathematics, English',
        fees: 'M25,000 per year',
        capacity: 100,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },
      {
        id: 'fba-nul-accounting',
        name: 'Bachelor of commerce (BCom) in Accounting',
        code: 'BCA201',
        facultyId: 'fba-nul',
        institutionId: 'nul',
        duration: '4 years',
        credits: 120,
        minGPA: 2.5,
        description: 'Accounting program preparing students for professional certifications and financial reporting',
        requirements: ['Mathematics A-Level', 'English proficiency'],
        qualification: 'Mathematics, English',
        fees: 'M25,000 per year',
        capacity: 100,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },
      {
        id: 'fba-nul-risk',
        name: 'Bachelor of commerce (BCom) in Risk Management',
        code: 'BCR301',
        facultyId: 'fba-nul',
        institutionId: 'nul',
        duration: '4 years',
        credits: 120,
        minGPA: 2.5,
        description: 'Risk management program covering risk assessment, insurance, and financial risk analysis',
        requirements: ['Mathematics A-Level', 'English proficiency'],
        qualification: 'Mathematics, English',
        fees: 'M25,000 per year',
        capacity: 80,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },
      {
        id: 'fba-nul-bba',
        name: 'Bachelor of Business Administration (BBA) in Business Management',
        code: 'BBA401',
        facultyId: 'fba-nul',
        institutionId: 'nul',
        duration: '4 years',
        credits: 120,
        minGPA: 2.5,
        description: 'Business administration program focusing on management principles, entrepreneurship, and organizational behavior',
        requirements: ['Mathematics A-Level', 'English proficiency'],
        qualification: 'Mathematics, English',
        fees: 'M25,000 per year',
        capacity: 120,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },

      // FACULTY OF BUSINESS AND ACCOUNTING (FBA) - BOTHO
      {
        id: 'fba-botho-finance',
        name: 'Bachelor of commerce (BCom) in Finance',
        code: 'BCF501',
        facultyId: 'fba-botho',
        institutionId: 'botho',
        duration: '4 years',
        credits: 120,
        minGPA: 2.5,
        description: 'Modern finance program with industry focus on financial technology and investment banking',
        requirements: ['Mathematics A-Level', 'English proficiency'],
        qualification: 'Mathematics, English',
        fees: 'M30,000 per year',
        capacity: 90,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },
      {
        id: 'fba-botho-accounting',
        name: 'Bachelor of commerce (BCom) in Accounting',
        code: 'BCA601',
        facultyId: 'fba-botho',
        institutionId: 'botho',
        duration: '4 years',
        credits: 120,
        minGPA: 2.5,
        description: 'Professional accounting program with ACCA accreditation pathway',
        requirements: ['Mathematics A-Level', 'English proficiency'],
        qualification: 'Mathematics, English',
        fees: 'M30,000 per year',
        capacity: 90,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },
      {
        id: 'fba-botho-risk',
        name: 'Bachelor of commerce (BCom) in Risk Management',
        code: 'BCR701',
        facultyId: 'fba-botho',
        institutionId: 'botho',
        duration: '4 years',
        credits: 120,
        minGPA: 2.5,
        description: 'Advanced risk management program covering enterprise risk management and compliance',
        requirements: ['Mathematics A-Level', 'English proficiency'],
        qualification: 'Mathematics, English',
        fees: 'M30,000 per year',
        capacity: 70,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },
      {
        id: 'fba-botho-bba',
        name: 'Bachelor of Business Administration (BBA) in Business Management',
        code: 'BBA801',
        facultyId: 'fba-botho',
        institutionId: 'botho',
        duration: '4 years',
        credits: 120,
        minGPA: 2.5,
        description: 'Business management program with emphasis on leadership and strategic planning',
        requirements: ['Mathematics A-Level', 'English proficiency'],
        qualification: 'Mathematics, English',
        fees: 'M30,000 per year',
        capacity: 100,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },

      // FACULTY OF ENGINEERING AND TECHNOLOGY (FET) - LIMKOKWING
      {
        id: 'fet-limkokwing-computing',
        name: 'Bachelor of Science (BSc) in Computing',
        code: 'BSC901',
        facultyId: 'fet-limkokwing',
        institutionId: 'limkokwing',
        duration: '4 years',
        credits: 120,
        minGPA: 3.0,
        description: 'Computing program covering software development, algorithms, and computer systems',
        requirements: ['Mathematics A-Level', 'English proficiency', 'Physics preferred'],
        qualification: 'Mathematics, English, Science',
        fees: 'M35,000 per year',
        capacity: 80,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },
      {
        id: 'fet-limkokwing-datascience',
        name: 'Bachelor of Science (BSc) in Data Science',
        code: 'BSD101',
        facultyId: 'fet-limkokwing',
        institutionId: 'limkokwing',
        duration: '4 years',
        credits: 120,
        minGPA: 3.0,
        description: 'Data science program covering big data analytics, machine learning, and statistical modeling',
        requirements: ['Mathematics A-Level', 'English proficiency', 'Physics preferred'],
        qualification: 'Mathematics, English, Science',
        fees: 'M35,000 per year',
        capacity: 60,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },
      {
        id: 'fet-limkokwing-mobile',
        name: 'Bachelor of Science (BSc) in Mobile Computing',
        code: 'BSM201',
        facultyId: 'fet-limkokwing',
        institutionId: 'limkokwing',
        duration: '4 years',
        credits: 120,
        minGPA: 3.0,
        description: 'Mobile computing program focusing on mobile app development and IoT technologies',
        requirements: ['Mathematics A-Level', 'English proficiency', 'Physics preferred'],
        qualification: 'Mathematics, English, Science',
        fees: 'M35,000 per year',
        capacity: 70,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },
      {
        id: 'fet-limkokwing-networking',
        name: 'Bachelor of Science (BSc) in Computer Networking',
        code: 'BSN301',
        facultyId: 'fet-limkokwing',
        institutionId: 'limkokwing',
        duration: '4 years',
        credits: 120,
        minGPA: 3.0,
        description: 'Computer networking program covering network infrastructure, cybersecurity, and cloud computing',
        requirements: ['Mathematics A-Level', 'English proficiency', 'Physics preferred'],
        qualification: 'Mathematics, English, Science',
        fees: 'M35,000 per year',
        capacity: 75,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },

      // FACULTY OF ENGINEERING AND TECHNOLOGY (FET) - LEROTHOLI
      {
        id: 'fet-lerotholi-computing',
        name: 'Bachelor of Science (BSc) in Computing',
        code: 'BSC401',
        facultyId: 'fet-lerotholi',
        institutionId: 'lerotholi',
        duration: '4 years',
        credits: 120,
        minGPA: 2.5,
        description: 'Technical computing program with practical focus on software development and systems administration',
        requirements: ['Mathematics A-Level', 'English proficiency'],
        qualification: 'Mathematics, English, Science',
        fees: 'M20,000 per year',
        capacity: 100,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },
      {
        id: 'fet-lerotholi-datascience',
        name: 'Bachelor of Science (BSc) in Data Science',
        code: 'BSD501',
        facultyId: 'fet-lerotholi',
        institutionId: 'lerotholi',
        duration: '4 years',
        credits: 120,
        minGPA: 2.5,
        description: 'Data science program with emphasis on practical data analysis and visualization',
        requirements: ['Mathematics A-Level', 'English proficiency'],
        qualification: 'Mathematics, English, Science',
        fees: 'M20,000 per year',
        capacity: 80,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },
      {
        id: 'fet-lerotholi-mobile',
        name: 'Bachelor of Science (BSc) in Mobile Computing',
        code: 'BSM601',
        facultyId: 'fet-lerotholi',
        institutionId: 'lerotholi',
        duration: '4 years',
        credits: 120,
        minGPA: 2.5,
        description: 'Mobile computing program with hands-on mobile application development',
        requirements: ['Mathematics A-Level', 'English proficiency'],
        qualification: 'Mathematics, English, Science',
        fees: 'M20,000 per year',
        capacity: 90,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },
      {
        id: 'fet-lerotholi-networking',
        name: 'Bachelor of Science (BSc) in Computer Networking',
        code: 'BSN701',
        facultyId: 'fet-lerotholi',
        institutionId: 'lerotholi',
        duration: '4 years',
        credits: 120,
        minGPA: 2.5,
        description: 'Computer networking program with practical network setup and maintenance training',
        requirements: ['Mathematics A-Level', 'English proficiency'],
        qualification: 'Mathematics, English, Science',
        fees: 'M20,000 per year',
        capacity: 85,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      },

      // FACULTY OF HEALTH AND EDUCATION (FHE) - NUL
      {
        id: 'fhe-nul-health',
        name: 'Bachelor of Science (BSc) in Health Information Management',
        code: 'BSH801',
        facultyId: 'fhe-nul',
        institutionId: 'nul',
        duration: '4 years',
        credits: 120,
        minGPA: 2.5,
        description: 'Health information management program covering healthcare data systems and medical informatics',
        requirements: ['Mathematics A-Level', 'English proficiency', 'Science subjects'],
        qualification: 'Mathematics, English, Science',
        fees: 'M28,000 per year',
        capacity: 60,
        enrolled: 0,
        deadline: '2024-12-31',
        startDate: '2025-01-15'
      }
    ];

    for (const course of courses) {
      await db.collection('courses').doc(course.id).set({
        ...course,
        status: 'active',
        createdAt: new Date()
      });
    }

    // Create Jobs collection with sample jobs
    const jobs = [
      {
        id: 'job1',
        title: 'Software Developer',
        companyId: 'company1',
        description: 'Develop and maintain software applications for our clients',
        requirements: ['Bachelor\'s degree in Computer Science or related field', '2+ years experience', 'JavaScript, React, Node.js'],
        location: 'Maseru, Lesotho',
        salary: 'M15,000 - M25,000',
        type: 'Full-time',
        status: 'open',
        applications: [],
        createdAt: new Date(),
        skills: ['JavaScript', 'React', 'Node.js', 'Python']
      },
      {
        id: 'job2',
        title: 'Business Analyst',
        companyId: 'company1',
        description: 'Analyze business requirements and create technical specifications',
        requirements: ['Bachelor\'s degree in Business or related field', '1+ years experience', 'Analytical skills'],
        location: 'Maseru, Lesotho',
        salary: 'M12,000 - M18,000',
        type: 'Full-time',
        status: 'open',
        applications: [],
        createdAt: new Date(),
        skills: ['Business Analysis', 'Requirements Gathering', 'SQL']
      }
    ];

    for (const job of jobs) {
      await db.collection('jobPostings').doc(job.id).set(job);
    }

    // Create Admissions collection
    await db.collection('admissions').doc('admission1').set({
      title: '2025 Undergraduate Admissions',
      institutionId: 'nul',
      description: 'Open admissions for undergraduate programs at National University of Lesotho',
      deadline: '2024-12-31',
      requirements: ['A-Level certificate', 'Minimum GPA 2.5', 'English proficiency'],
      status: 'open',
      applications: [],
      createdAt: new Date()
    });

    console.log('All collections created successfully!');
    console.log('Collections created:');
    console.log('- admins');
    console.log('- students');
    console.log('- companies');
    console.log('- institutions (4 institutions: NUL, Limkokwing, Botho, Lerotholi Polytechnic)');
    console.log('- faculties (5 faculties: FBA-NUL, FBA-Botho, FET-Limkokwing, FET-Lerotholi, FHE-NUL)');
    console.log('- courses (17 courses across faculties)');
    console.log('- jobPostings');
    console.log('- admissions');

  } catch (error) {
    console.error('Error creating collections:', error);
  }
}

// Run the function
createCollections().then(() => {
  console.log('Script completed.');
  process.exit(0);
}).catch((error) => {
  console.error('Script failed:', error);
  process.exit(1);
});

module.exports = { createCollections };
