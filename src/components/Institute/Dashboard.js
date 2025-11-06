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
  LinearProgress
} from '@mui/material';
import {
  School,
  People,
  Assignment,
  TrendingUp,
  Notifications,
  Add,
  Visibility
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import Loader from '../Shared/Loader';

const InstituteDashboard = () => {
  const { userProfile } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentApplications, setRecentApplications] = useState([]);
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    // Mock data - replace with actual API calls
    const mockStats = {
      totalStudents: 450,
      totalCourses: 12,
      totalApplications: 89,
      approvedApplications: 67,
      pendingApplications: 22
    };

    const mockApplications = [
      { id: 1, student: 'John Doe', course: 'Computer Science', status: 'pending', appliedDate: '2024-01-15', gpa: 3.8 },
      { id: 2, student: 'Jane Smith', course: 'Business Administration', status: 'approved', appliedDate: '2024-01-14', gpa: 3.9 },
      { id: 3, student: 'Bob Johnson', course: 'Mechanical Engineering', status: 'pending', appliedDate: '2024-01-13', gpa: 3.6 },
      { id: 4, student: 'Alice Brown', course: 'Psychology', status: 'approved', appliedDate: '2024-01-12', gpa: 3.7 }
    ];

    const mockCourses = [
      { id: 1, name: 'Computer Science', enrolled: 85, capacity: 100, status: 'active' },
      { id: 2, name: 'Business Administration', enrolled: 92, capacity: 100, status: 'active' },
      { id: 3, name: 'Mechanical Engineering', enrolled: 78, capacity: 100, status: 'active' },
      { id: 4, name: 'Psychology', enrolled: 65, capacity: 80, status: 'active' }
    ];

    setTimeout(() => {
      setStats(mockStats);
      setRecentApplications(mockApplications);
      setCourses(mockCourses);
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) {
    return <Loader text="Loading institute dashboard..." />;
  }

  const statCards = [
    {
      title: 'Total Students',
      value: stats.totalStudents,
      icon: <People color="primary" />,
      color: 'primary.main'
    },
    {
      title: 'Active Courses',
      value: stats.totalCourses,
      icon: <School color="secondary" />,
      color: 'secondary.main'
    },
    {
      title: 'Total Applications',
      value: stats.totalApplications,
      icon: <Assignment color="success" />,
      color: 'success.main'
    },
    {
      title: 'Approval Rate',
      value: `${Math.round((stats.approvedApplications / stats.totalApplications) * 100)}%`,
      icon: <TrendingUp color="warning" />,
      color: 'warning.main'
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
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Institute Dashboard
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Welcome back, {userProfile?.name || 'Institute'}! Manage your courses and applications.
      </Typography>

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

        {/* Course Overview */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Course Enrollment
              </Typography>
              <Button variant="outlined" size="small" startIcon={<Add />}>
                Add Course
              </Button>
            </Box>
            <List>
              {courses.map((course, index) => (
                <React.Fragment key={course.id}>
                  <ListItem>
                    <ListItemText
                      primary={course.name}
                      secondary={`${course.enrolled}/${course.capacity} enrolled`}
                    />
                    <Box sx={{ minWidth: 100 }}>
                      <LinearProgress
                        variant="determinate"
                        value={(course.enrolled / course.capacity) * 100}
                        sx={{ mb: 1 }}
                      />
                      <Typography variant="caption" color="text.secondary">
                        {Math.round((course.enrolled / course.capacity) * 100)}% full
                      </Typography>
                    </Box>
                  </ListItem>
                  {index < courses.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Recent Applications */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Recent Applications
              </Typography>
              <Button variant="outlined" size="small" startIcon={<Visibility />}>
                View All
              </Button>
            </Box>
            <List>
              {recentApplications.map((application, index) => (
                <React.Fragment key={application.id}>
                  <ListItem>
                    <ListItemText
                      primary={`${application.student} - ${application.course}`}
                      secondary={`Applied: ${application.appliedDate} | GPA: ${application.gpa}`}
                    />
                    <Chip
                      label={application.status}
                      color={getStatusColor(application.status)}
                      size="small"
                    />
                  </ListItem>
                  {index < recentApplications.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              <Button variant="contained" startIcon={<Add />}>
                Publish New Admission
              </Button>
              <Button variant="outlined" startIcon={<People />}>
                Manage Faculty
              </Button>
              <Button variant="outlined" startIcon={<School />}>
                Manage Courses
              </Button>
              <Button variant="outlined" startIcon={<Assignment />}>
                Review Applications
              </Button>
              <Button variant="outlined" startIcon={<TrendingUp />}>
                View Reports
              </Button>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default InstituteDashboard;
