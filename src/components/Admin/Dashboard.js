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
  Chip
} from '@mui/material';
import {
  School,
  Business,
  Person,
  TrendingUp,
  Assignment,
  Notifications
} from '@mui/icons-material';
import { useAuth } from '../../context/AuthContext';
import Loader from '../Shared/Loader';

const AdminDashboard = () => {
  const { userProfile } = useAuth();
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [recentActivities, setRecentActivities] = useState([]);

  useEffect(() => {
    // Mock data - replace with actual API calls
    const mockStats = {
      totalInstitutions: 25,
      totalCompanies: 15,
      totalStudents: 500,
      totalApplications: 120
    };

    const mockActivities = [
      { id: 1, type: 'institution', message: 'New institution registered: Tech University', timestamp: '2024-01-15 10:30' },
      { id: 2, type: 'company', message: 'Company profile updated: Google Inc.', timestamp: '2024-01-15 09:15' },
      { id: 3, type: 'student', message: 'Student application submitted for MIT', timestamp: '2024-01-15 08:45' },
      { id: 4, type: 'system', message: 'System maintenance completed', timestamp: '2024-01-14 23:00' }
    ];

    setTimeout(() => {
      setStats(mockStats);
      setRecentActivities(mockActivities);
      setLoading(false);
    }, 1000);
  }, []);

  if (loading) {
    return <Loader text="Loading dashboard..." />;
  }

  const statCards = [
    {
      title: 'Total Institutions',
      value: stats.totalInstitutions,
      icon: <School color="primary" />,
      color: 'primary.main'
    },
    {
      title: 'Total Companies',
      value: stats.totalCompanies,
      icon: <Business color="secondary" />,
      color: 'secondary.main'
    },
    {
      title: 'Total Students',
      value: stats.totalStudents,
      icon: <Person color="success" />,
      color: 'success.main'
    },
    {
      title: 'Total Applications',
      value: stats.totalApplications,
      icon: <Assignment color="warning" />,
      color: 'warning.main'
    }
  ];

  const getActivityIcon = (type) => {
    switch (type) {
      case 'institution':
        return <School />;
      case 'company':
        return <Business />;
      case 'student':
        return <Person />;
      default:
        return <Notifications />;
    }
  };

  const getActivityColor = (type) => {
    switch (type) {
      case 'institution':
        return 'primary';
      case 'company':
        return 'secondary';
      case 'student':
        return 'success';
      default:
        return 'default';
    }
  };

  return (
    <Container maxWidth="lg" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Admin Dashboard
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Welcome back, {userProfile?.name || 'Admin'}! Here's an overview of the platform.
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

        {/* Recent Activities */}
        <Grid item xs={12} md={8}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Recent Activities
            </Typography>
            <List>
              {recentActivities.map((activity, index) => (
                <React.Fragment key={activity.id}>
                  <ListItem>
                    <Box sx={{ mr: 2 }}>
                      {getActivityIcon(activity.type)}
                    </Box>
                    <ListItemText
                      primary={activity.message}
                      secondary={activity.timestamp}
                    />
                    <Chip
                      label={activity.type}
                      color={getActivityColor(activity.type)}
                      size="small"
                      variant="outlined"
                    />
                  </ListItem>
                  {index < recentActivities.length - 1 && <Divider />}
                </React.Fragment>
              ))}
            </List>
          </Paper>
        </Grid>

        {/* Quick Actions */}
        <Grid item xs={12} md={4}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Quick Actions
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              <Typography variant="body2" color="text.secondary">
                • Manage Institutions
              </Typography>
              <Typography variant="body2" color="text.secondary">
                • Manage Companies
              </Typography>
              <Typography variant="body2" color="text.secondary">
                • View Reports
              </Typography>
              <Typography variant="body2" color="text.secondary">
                • System Settings
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default AdminDashboard;
