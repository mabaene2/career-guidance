import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Box,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Grid,
  Avatar,
  Alert,
  TextField,
  Rating
} from '@mui/material';
import {
  Work,
  Business,
  LocationOn,
  CalendarToday,
  AttachMoney,
  Visibility,
  CheckCircle,
  Cancel,
  Info,
  Star
} from '@mui/icons-material';
import Loader from '../Shared/Loader';

const JobApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    const fetchJobApplications = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/student/job-applications');
        if (response.ok) {
          const data = await response.json();
          setApplications(data);
        } else {
          console.error('Failed to fetch job applications');
          setApplications([]);
        }
      } catch (error) {
        console.error('Error fetching job applications:', error);
        setApplications([]);
      } finally {
        setLoading(false);
      }
    };

    fetchJobApplications();
  }, []);

  const handleViewDetails = (application) => {
    setSelectedApplication(application);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedApplication(null);
  };

  const handleWithdrawApplication = (id) => {
    setApplications(applications.map(app =>
      app.id === id ? { ...app, status: 'withdrawn' } : app
    ));
    setAlert({ type: 'success', message: 'Application withdrawn successfully!' });
    setTimeout(() => setAlert(null), 3000);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'accepted':
        return 'success';
      case 'interview':
        return 'info';
      case 'pending':
        return 'warning';
      case 'rejected':
        return 'error';
      case 'withdrawn':
        return 'default';
      default:
        return 'default';
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'accepted':
        return <CheckCircle />;
      case 'interview':
        return <Info />;
      case 'pending':
        return <Info />;
      case 'rejected':
        return <Cancel />;
      default:
        return null;
    }
  };

  if (loading) {
    return <Loader text="Loading job applications..." />;
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        My Job Applications
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Track your job applications and interview progress
      </Typography>

      {alert && (
        <Alert severity={alert.type} sx={{ mb: 2 }}>
          {alert.message}
        </Alert>
      )}

      <Paper elevation={2}>
        <TableContainer>
          <Table>
            <TableHead>
              <TableRow>
                <TableCell>Job Position</TableCell>
                <TableCell>Company</TableCell>
                <TableCell>Applied Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {applications.map((application) => (
                <TableRow key={application.id}>
                  <TableCell>
                    <Box>
                      <Typography variant="body1">{application.job.title}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {application.job.type} • {application.job.salary}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ width: 32, height: 32 }}>
                        {application.job.company.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body1">{application.job.company}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {application.job.location}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{application.appliedDate}</TableCell>
                  <TableCell>
                    <Chip
                      label={application.status}
                      color={getStatusColor(application.status)}
                      size="small"
                      icon={getStatusIcon(application.status)}
                    />
                  </TableCell>
                  <TableCell>
                    <Button
                      size="small"
                      variant="outlined"
                      onClick={() => handleViewDetails(application)}
                    >
                      View Details
                    </Button>
                    {application.status === 'pending' && (
                      <Button
                        size="small"
                        color="error"
                        sx={{ ml: 1 }}
                        onClick={() => handleWithdrawApplication(application.id)}
                      >
                        Withdraw
                      </Button>
                    )}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          Application Details
        </DialogTitle>
        <DialogContent>
          {selectedApplication && (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <Work />
                    Job Information
                  </Typography>
                  <Box sx={{ pl: 4 }}>
                    <Typography><strong>Position:</strong> {selectedApplication.job.title}</Typography>
                    <Typography><strong>Company:</strong> {selectedApplication.job.company}</Typography>
                    <Typography><strong>Location:</strong> {selectedApplication.job.location}</Typography>
                    <Typography><strong>Type:</strong> {selectedApplication.job.type}</Typography>
                    <Typography><strong>Salary:</strong> {selectedApplication.job.salary}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', mt: 1 }}>
                      <Typography variant="body2" sx={{ mr: 1 }}>Company Rating:</Typography>
                      <Rating value={selectedApplication.rating} readOnly size="small" />
                      <Typography variant="body2" sx={{ ml: 1 }}>
                        {selectedApplication.rating}/5
                      </Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CalendarToday />
                    Application Timeline
                  </Typography>
                  <Box sx={{ pl: 4 }}>
                    <Typography><strong>Applied:</strong> {selectedApplication.appliedDate}</Typography>
                    <Typography><strong>Last Update:</strong> {selectedApplication.lastUpdate}</Typography>
                    <Typography><strong>Status:</strong>
                      <Chip
                        label={selectedApplication.status}
                        color={getStatusColor(selectedApplication.status)}
                        size="small"
                        sx={{ ml: 1 }}
                      />
                    </Typography>
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Application Notes
                  </Typography>
                  <Alert severity={
                    selectedApplication.status === 'accepted' ? 'success' :
                    selectedApplication.status === 'interview' ? 'info' :
                    selectedApplication.status === 'rejected' ? 'error' : 'info'
                  }>
                    {selectedApplication.notes}
                  </Alert>
                </Grid>

                {selectedApplication.status === 'accepted' && (
                  <Grid item xs={12}>
                    <Alert severity="success">
                      <Typography variant="body2">
                        <strong>Congratulations!</strong> You have been selected for this position.
                        Please check your email for offer details and next steps.
                      </Typography>
                    </Alert>
                  </Grid>
                )}

                {selectedApplication.status === 'interview' && (
                  <Grid item xs={12}>
                    <Alert severity="info">
                      <Typography variant="body2">
                        <strong>Interview Scheduled!</strong> Check your email for interview details,
                        preparation materials, and logistics.
                      </Typography>
                    </Alert>
                  </Grid>
                )}
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Close</Button>
          {selectedApplication?.status === 'accepted' && (
            <Button variant="contained" color="success">
              Accept Offer
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default JobApplications;
