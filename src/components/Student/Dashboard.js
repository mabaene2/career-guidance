import React, { useState, useEffect } from 'react';
import {
  Container,
  Grid,
  Paper,
  Typography,
  Box,
  Card,
  CardContent,
  List,
  ListItem,
  ListItemText,
  Divider,
  Chip,
  Button,
  LinearProgress,
  Avatar
} from '@mui/material';
import {
  School,
  Assignment,
  Work,
  TrendingUp,
  Person,
  Grade,
  CalendarToday
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import { studentAPI } from '../../utils/api';

import Loader from '../Shared/Loader';

const StudentDashboard = () => {
  const { userProfile } = useAuth();
  const [stats, setStats] = useState({
    totalApplications: 0,
    approvedApplications: 0,
    pendingApplications: 0,
    rejectedApplications: 0,
    gpa: 0,
    completedCourses: 0,
    totalCredits: 120
  });
  const [loading, setLoading] = useState(true);
  const [applications, setApplications] = useState([]);
  const [admissions, setAdmissions] = useState([]);
  const [jobApplications, setJobApplications] = useState([]);
  const [eligibleCourses, setEligibleCourses] = useState([]);


  useEffect(() => {
    const fetchDashboardData = async () => {
      try {
        setLoading(true);
        // setLoadingEligibleCourses(true);

        // Fetch real data from APIs
        const [applicationsRes, admissionsRes, jobApplicationsRes, eligibleRes] = await Promise.all([
          studentAPI.getMyApplications(),
          studentAPI.getAdmissionResults(),
          studentAPI.getMyJobApplications(),
          studentAPI.getEligibleCourses().catch(() => ({ eligibleCourses: [], transcriptAnalysis: null }))
        ]);

        setApplications(applicationsRes);
        setAdmissions(admissionsRes);
        setJobApplications(jobApplicationsRes);
        setEligibleCourses(eligibleRes.eligibleCourses || []);

        // Calculate stats from real data
        const totalApplications = applicationsRes.length;
        const approvedApplications = applicationsRes.filter(app => app.status === 'approved').length;
        const pendingApplications = applicationsRes.filter(app => app.status === 'pending').length;
        const rejectedApplications = applicationsRes.filter(app => app.status === 'rejected').length;

        setStats({
          totalApplications,
          approvedApplications,
          pendingApplications,
          rejectedApplications,
          gpa: eligibleRes.transcriptAnalysis?.gpa || 0,
          completedCourses: eligibleRes.transcriptAnalysis?.completedCourses || 0,
          totalCredits: 120
        });

      } catch (err) {
        console.error('Error fetching dashboard data:', err);
      } finally {
        setLoading(false);
        // setLoadingEligibleCourses(false);
      }
    };

    fetchDashboardData();
  }, [userProfile]);

  if (loading) {
    return <Loader text="Loading student dashboard..." />;
  }

  const statCards = [
    {
      title: 'Total Applications',
      value: stats.totalApplications,
      icon: <Assignment color="primary" />,
      color: 'primary.main'
    },
    {
      title: 'Approved',
      value: stats.approvedApplications,
      icon: <School color="success" />,
      color: 'success.main'
    },
    {
      title: 'Pending',
      value: stats.pendingApplications,
      icon: <TrendingUp color="warning" />,
      color: 'warning.main'
    },
    {
      title: 'GPA',
      value: stats.gpa,
      icon: <Grade color="info" />,
      color: 'info.main'
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'approved':
        return 'success';
      case 'pending':
        return 'warning';
      case 'rejected':
        return 'error';
      case 'interview':
        return 'info';
      case 'open':
        return 'primary';
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Avatar sx={{ width: 64, height: 64, mr: 2 }}>
          {userProfile?.name?.charAt(0) || 'S'}
        </Avatar>
        <Box>
          <Typography variant="h4">
            Welcome back, {userProfile?.name || 'Student'}!
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Track your applications and explore opportunities
          </Typography>
        </Box>
      </Box>

      <Grid container spacing={3}>
        {/* Statistics Cards */}
        {statCards.map((card, index) => (
          <Grid item xs={12} sm={6} md={3} key={index}>
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  {card.icon}
                  <Typography variant="h6" sx={{ ml: 1 }}>
                    {card.title}
                  </Typography>
                </Box>
                <Typography variant="h4" sx={{ color: card.color, fontWeight: 'bold' }}>
                  {card.value}
                </Typography>
              </CardContent>
            </Card>
          </Grid>
        ))}

        {/* Academic Progress */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Academic Progress
            </Typography>
            <Box sx={{ mb: 2 }}>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Course Completion: {stats.completedCourses}/{stats.totalCredits} credits
              </Typography>
              <LinearProgress
                variant="determinate"
                value={(stats.completedCourses / stats.totalCredits) * 100}
                sx={{ height: 8, borderRadius: 4 }}
              />
              <Typography variant="caption" color="text.secondary" sx={{ mt: 1, display: 'block' }}>
                {Math.round((stats.completedCourses / stats.totalCredits) * 100)}% complete
              </Typography>
            </Box>
            <Typography variant="body2">
              Current GPA: <strong>{stats.gpa}</strong>
            </Typography>
          </Paper>
        </Grid>

        {/* Recent Applications */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Recent Applications
              </Typography>
              <Button size="small" variant="outlined">
                View All
              </Button>
            </Box>
            <List>
              {applications.map((application, index) => (
                <React.Fragment key={application.id}>
                  <ListItem>
                    <ListItemText
                      primary={`${application.course} - ${application.institute}`}
                      secondary={`Applied: ${application.appliedDate}`}
                    />
                    <Chip
                      label={application.status}
                      color={getStatusColor(application.status)}
                      size="small"
                    />
                  </ListItem>
                  {index < applications.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Available Admissions */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Available Admissions
              </Typography>
              <Button size="small" variant="outlined">
                Browse All
              </Button>
            </Box>
            <List>
              {admissions.map((admission, index) => (
                <React.Fragment key={admission.id}>
                  <ListItem>
                    <ListItemText
                      primary={admission.title}
                      secondary={`${admission.institute} • Deadline: ${admission.deadline}`}
                    />
                    <Chip
                      label={admission.status}
                      color={getStatusColor(admission.status)}
                      size="small"
                    />
                  </ListItem>
                  {index < admissions.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Job Applications */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Job Applications
              </Typography>
              <Button size="small" variant="outlined">
                View All
              </Button>
            </Box>
            <List>
              {jobApplications.map((job, index) => (
                <React.Fragment key={job.id}>
                  <ListItem>
                    <ListItemText
                      primary={`${job.position} at ${job.company}`}
                      secondary={`Applied: ${job.appliedDate}`}
                    />
                    <Chip
                      label={job.status}
                      color={getStatusColor(job.status)}
                      size="small"
                    />
                  </ListItem>
                  {index < jobApplications.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Eligible Courses */}
        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Eligible Courses (Based on Your Transcript)
              </Typography>
              <Button size="small" variant="outlined">
                View All Eligible
              </Button>
            </Box>
            {eligibleCourses.length > 0 ? (
              <Grid container spacing={2}>
                {eligibleCourses.slice(0, 2).map((course, index) => (
                  <Grid item xs={12} md={6} key={course.id || index}>
                    <Card variant="outlined" sx={{ p: 2 }}>
                      <Typography variant="h6" color="primary">
                        {course.name}
                      </Typography>
                      <Typography variant="body2" color="text.secondary" gutterBottom>
                        {course.institution?.name || course.instituteName}
                      </Typography>
                      <Typography variant="body2">
                        Duration: {course.duration} • Credits: {course.credits}
                      </Typography>
                      <Typography variant="body2">
                        Requirements: GPA {course.minGPA}+
                      </Typography>
                      <Button
                        size="small"
                        variant="contained"
                        sx={{ mt: 1 }}
                        onClick={() => console.log(`Apply for ${course.name}`)}
                      >
                        Apply Now
                      </Button>
                    </Card>
                  </Grid>
                ))}
              </Grid>
            ) : (
              <Box sx={{ textAlign: 'center', py: 4 }}>
                <Typography variant="body1" color="text.secondary" gutterBottom>
                  No eligible courses found
                </Typography>
                <Typography variant="body2" color="text.secondary">
                  Upload your transcript to see courses you're eligible for
                </Typography>
              </Box>
            )}
          </Paper>
        </Grid>

        {/* Submitted Documents */}
        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Submitted Documents
            </Typography>
            {userProfile?.transcriptAnalysis ? (
              <Box>
                <Typography variant="subtitle1" gutterBottom>
                  Transcript Analysis
                </Typography>
                <Grid container spacing={2}>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2">
                      <strong>GPA:</strong> {userProfile.transcriptAnalysis.gpa}
                    </Typography>
                    <Typography variant="body2">
                      <strong>Qualifications:</strong> {userProfile.transcriptAnalysis.qualifications?.join(', ') || 'None'}
                    </Typography>
                  </Grid>
                  <Grid item xs={12} md={6}>
                    <Typography variant="body2">
                      <strong>Subjects:</strong> {userProfile.transcriptAnalysis.subjects?.join(', ') || 'None'}
                    </Typography>
                  </Grid>
                </Grid>
                {userProfile.transcriptUrl && (
                  <Box sx={{ mt: 2 }}>
                    <Button
                      variant="outlined"
                      size="small"
                      onClick={() => window.open(userProfile.transcriptUrl, '_blank')}
                    >
                      View Transcript
                    </Button>
                  </Box>
                )}
              </Box>
            ) : (
              <Typography variant="body2" color="text.secondary">
                No transcript uploaded yet. Upload your transcript to see analysis and eligible courses.
              </Typography>
            )}
          </Paper>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              <Button variant="contained" startIcon={<School />}>
                Apply for Courses
              </Button>
              <Button variant="outlined" startIcon={<Work />}>
                Browse Jobs
              </Button>
              <Button variant="outlined" startIcon={<Assignment />}>
                Upload Documents
              </Button>
              <Button variant="outlined" startIcon={<Person />}>
                Update Profile
              </Button>
              <Button variant="outlined" startIcon={<CalendarToday />}>
                View Schedule
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default StudentDashboard;
