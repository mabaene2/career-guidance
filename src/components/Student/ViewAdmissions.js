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
  Alert
} from '@mui/material';
import {
  Visibility,
  School,
  CalendarToday,
  LocationOn,
  Grade,
  CheckCircle,
  Cancel,
  Info
} from '@mui/icons-material';
import Loader from '../Shared/Loader';

const ViewAdmissions = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    const fetchApplications = async () => {
      try {
        setLoading(true);
        const response = await fetch('/api/student/applications');
        if (response.ok) {
          const data = await response.json();
          setApplications(data);
        } else {
          console.error('Failed to fetch applications');
          setApplications([]);
        }
      } catch (error) {
        console.error('Error fetching applications:', error);
        setApplications([]);
      } finally {
        setLoading(false);
      }
    };

    fetchApplications();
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
      case 'approved':
        return 'success';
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
      case 'approved':
        return <CheckCircle />;
      case 'pending':
        return <Info />;
      case 'rejected':
        return <Cancel />;
      default:
        return null;
    }
  };

  if (loading) {
    return <Loader text="Loading your applications..." />;
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        My Applications
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Track the status of your course applications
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
                <TableCell>Course</TableCell>
                <TableCell>Institute</TableCell>
                <TableCell>Applied Date</TableCell>
                <TableCell>GPA</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {applications.map((application) => (
                <TableRow key={application.id}>
                  <TableCell>
                    <Box>
                      <Typography variant="body1">{application.course.name}</Typography>
                      <Typography variant="body2" color="text.secondary">
                        {application.course.code}
                      </Typography>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ width: 32, height: 32 }}>
                        {application.institute.name.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body1">{application.institute.name}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {application.institute.location}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>{application.appliedDate}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Grade fontSize="small" />
                      <Typography variant="body1">{application.gpa}</Typography>
                    </Box>
                  </TableCell>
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
                    <School />
                    Course Information
                  </Typography>
                  <Box sx={{ pl: 4 }}>
                    <Typography><strong>Course:</strong> {selectedApplication.course.name}</Typography>
                    <Typography><strong>Code:</strong> {selectedApplication.course.code}</Typography>
                    <Typography><strong>Department:</strong> {selectedApplication.course.department}</Typography>
                    <Typography><strong>Institute:</strong> {selectedApplication.institute.name}</Typography>
                    <Typography><strong>Location:</strong> {selectedApplication.institute.location}</Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <CalendarToday />
                    Application Timeline
                  </Typography>
                  <Box sx={{ pl: 4 }}>
                    <Typography><strong>Applied:</strong> {selectedApplication.appliedDate}</Typography>
                    <Typography><strong>Decision:</strong> {selectedApplication.decisionDate || 'Pending'}</Typography>
                    <Typography><strong>GPA:</strong> {selectedApplication.gpa}</Typography>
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

                {selectedApplication.admissionDetails && (
                  <Grid item xs={12}>
                    <Typography variant="h6" gutterBottom>
                      Admission Details
                    </Typography>
                    <Box sx={{ pl: 4 }}>
                      <Typography><strong>Start Date:</strong> {selectedApplication.admissionDetails.startDate}</Typography>
                      <Typography><strong>Tuition:</strong> {selectedApplication.admissionDetails.tuition}</Typography>
                      <Typography><strong>Scholarship:</strong> {selectedApplication.admissionDetails.scholarship}</Typography>
                      <Typography><strong>Housing:</strong> {selectedApplication.admissionDetails.housing}</Typography>
                    </Box>
                  </Grid>
                )}

                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Submitted Documents
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                    {selectedApplication.documents.map((doc, index) => (
                      <Chip
                        key={index}
                        label={doc}
                        variant="outlined"
                        onClick={() => console.log(`View ${doc}`)}
                      />
                    ))}
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Notes
                  </Typography>
                  <Alert severity={selectedApplication.status === 'approved' ? 'success' : selectedApplication.status === 'rejected' ? 'error' : 'info'}>
                    {selectedApplication.notes}
                  </Alert>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Close</Button>
          {selectedApplication?.status === 'approved' && (
            <Button variant="contained" color="success">
              Accept Admission
            </Button>
          )}
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ViewAdmissions;
