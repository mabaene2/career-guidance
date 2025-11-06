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
  Avatar,
  LinearProgress
} from '@mui/material';
import {
  Business,
  Work,
  People,
  TrendingUp,
  Notifications,
  PostAdd,
  Visibility,
  CheckCircle
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import Loader from '../Shared/Loader';

const CompanyDashboard = () => {
  const { userProfile } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentJobs, setRecentJobs] = useState([]);
  const [recentApplications, setRecentApplications] = useState([]);

  useEffect(() => {
    // Mock data - replace with actual API calls
    const mockStats = {
      totalJobs: 12,
      activeJobs: 8,
      totalApplications: 156,
      newApplications: 23,
      hiredThisMonth: 5,
      companyRating: 4.2
    };

    const mockRecentJobs = [
      { id: 1, title: 'Software Engineer', applicants: 45, status: 'active', postedDate: '2024-01-10' },
      { id: 2, title: 'Product Manager', applicants: 32, status: 'active', postedDate: '2024-01-08' },
      { id: 3, title: 'UX Designer', applicants: 28, status: 'closed', postedDate: '2024-01-05' }
    ];

    const mockRecentApplications = [
      { id: 1, candidate: 'John Doe', position: 'Software Engineer', appliedDate: '2024-01-15', status: 'shortlisted' },
      { id: 2, candidate: 'Jane Smith', position: 'Product Manager', appliedDate: '2024-01-14', status: 'interview' },
      { id: 3, candidate: 'Bob Johnson', position: 'UX Designer', appliedDate: '2024-01-13', status: 'pending' }
    ];

    setTimeout(() => {
      setStats(mockStats);
      setRecentJobs(mockRecentJobs);
      setRecentApplications(mockRecentApplications);
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) {
    return <Loader text="Loading company dashboard..." />;
  }

  const statCards = [
    {
      title: 'Active Jobs',
      value: stats.activeJobs,
      icon: <Work color="primary" />,
      color: 'primary.main'
    },
    {
      title: 'Total Applications',
      value: stats.totalApplications,
      icon: <People color="success" />,
      color: 'success.main'
    },
    {
      title: 'New Applications',
      value: stats.newApplications,
      icon: <TrendingUp color="warning" />,
      color: 'warning.main'
    },
    {
      title: 'Hired This Month',
      value: stats.hiredThisMonth,
      icon: <CheckCircle color="info" />,
      color: 'info.main'
    }
  ];

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'closed':
        return 'error';
      case 'shortlisted':
        return 'info';
      case 'interview':
        return 'warning';
      case 'pending':
        return 'default';
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
        <Avatar sx={{ width: 64, height: 64, mr: 2 }}>
          {userProfile?.name?.charAt(0) || 'C'}
        </Avatar>
        <Box>
          <Typography variant="h4">
            Welcome back, {userProfile?.name || 'Company'}!
          </Typography>
          <Typography variant="subtitle1" color="text.secondary">
            Manage your job postings and review applications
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

        {/* Recent Job Postings */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 2 }}>
              <Typography variant="h6">
                Recent Job Postings
              </Typography>
              <Button size="small" variant="outlined">
                View All
              </Button>
            </Box>
            <List>
              {recentJobs.map((job, index) => (
                <React.Fragment key={job.id}>
                  <ListItem>
                    <ListItemText
                      primary={job.title}
                      secondary={`${job.applicants} applicants • Posted: ${job.postedDate}`}
                    />
                    <Chip
                      label={job.status}
                      color={getStatusColor(job.status)}
                      size="small"
                    />
                  </ListItem>
                  {index < recentJobs.length - 1 && <Divider />}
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
              <Button size="small" variant="outlined">
                View All
              </Button>
            </Box>
            <List>
              {recentApplications.map((application, index) => (
                <React.Fragment key={application.id}>
                  <ListItem>
                    <ListItemText
                      primary={`${application.candidate} - ${application.position}`}
                      secondary={`Applied: ${application.appliedDate}`}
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

        {/* Company Rating */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Company Rating
            </Typography>
            <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
              <Typography variant="h4" sx={{ mr: 2, color: 'warning.main' }}>
                {stats.companyRating}/5
              </Typography>
              <Box sx={{ flex: 1 }}>
                <LinearProgress
                  variant="determinate"
                  value={(stats.companyRating / 5) * 100}
                  sx={{ height: 8, borderRadius: 4 }}
                />
              </Box>
            </Box>
            <Typography variant="body2" color="text.secondary">
              Based on candidate feedback and reviews
            </Typography>
          </Paper>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 2 }}>
              <Button variant="contained" startIcon={<PostAdd />}>
                Post New Job
              </Button>
              <Button variant="outlined" startIcon={<Visibility />}>
                View Applications
              </Button>
              <Button variant="outlined" startIcon={<Business />}>
                Company Profile
              </Button>
              <Button variant="outlined" startIcon={<People />}>
                Talent Pool
              </Button>
            </Box>
          </Paper>
        </Grid>

        {/* Notifications */}
        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Recent Notifications
            </Typography>
            <List>
              <ListItem>
                <ListItemText
                  primary="New application received"
                  secondary="John Doe applied for Software Engineer position • 2 hours ago"
                />
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemText
                  primary="Interview scheduled"
                  secondary="Jane Smith interview scheduled for Product Manager • Tomorrow 2:00 PM"
                />
              </ListItem>
              <Divider />
              <ListItem>
                <ListItemText
                  primary="Job posting expires soon"
                  secondary="UX Designer position expires in 3 days • 5 hours ago"
                />
              </ListItem>
            </List>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default CompanyDashboard;
