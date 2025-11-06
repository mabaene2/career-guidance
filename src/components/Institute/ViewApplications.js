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
  Button,
  Chip,
  IconButton,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Box,
  Alert,
  TextField,
  Grid,
  Avatar
} from '@mui/material';
import {
  Visibility,
  CheckCircle,
  Cancel,
  Person,
  School,
  Grade
} from '@mui/icons-material';
import Loader from '../Shared/Loader';

const ViewApplications = () => {
  const [applications, setApplications] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplication, setSelectedApplication] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    // Mock data - replace with actual API calls
    const mockApplications = [
      {
        id: 1,
        student: {
          name: 'John Doe',
          email: 'john.doe@email.com',
          phone: '+1-555-0101',
          gpa: 3.8,
          avatar: null
        },
        course: {
          name: 'Computer Science',
          code: 'CS101',
          department: 'Computer Science'
        },
        status: 'pending',
        appliedDate: '2024-01-15',
        documents: ['transcript.pdf', 'recommendation.pdf'],
        notes: 'Strong programming background'
      },
      {
        id: 2,
        student: {
          name: 'Jane Smith',
          email: 'jane.smith@email.com',
          phone: '+1-555-0102',
          gpa: 3.9,
          avatar: null
        },
        course: {
          name: 'Business Administration',
          code: 'BA201',
          department: 'Business'
        },
        status: 'approved',
        appliedDate: '2024-01-14',
        documents: ['transcript.pdf', 'essay.pdf'],
        notes: 'Excellent leadership skills'
      },
      {
        id: 3,
        student: {
          name: 'Bob Johnson',
          email: 'bob.johnson@email.com',
          phone: '+1-555-0103',
          gpa: 3.6,
          avatar: null
        },
        course: {
          name: 'Mechanical Engineering',
          code: 'ME301',
          department: 'Engineering'
        },
        status: 'pending',
        appliedDate: '2024-01-13',
        documents: ['transcript.pdf'],
        notes: 'Good technical aptitude'
      }
    ];

    setTimeout(() => {
      setApplications(mockApplications);
      setLoading(false);
    }, 1000);
  }, []);

  const handleViewApplication = (application) => {
    setSelectedApplication(application);
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedApplication(null);
  };

  const handleStatusChange = (id, newStatus) => {
    setApplications(applications.map(app =>
      app.id === id ? { ...app, status: newStatus } : app
    ));
    setAlert({ type: 'success', message: `Application ${newStatus} successfully!` });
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
      default:
        return 'default';
    }
  };

  if (loading) {
    return <Loader text="Loading applications..." />;
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        View Applications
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
                <TableCell>Student</TableCell>
                <TableCell>Course</TableCell>
                <TableCell>GPA</TableCell>
                <TableCell>Applied Date</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {applications.map((application) => (
                <TableRow key={application.id}>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Avatar sx={{ width: 32, height: 32 }}>
                        {application.student.name.charAt(0)}
                      </Avatar>
                      <Box>
                        <Typography variant="body1">{application.student.name}</Typography>
                        <Typography variant="body2" color="text.secondary">
                          {application.student.email}
                        </Typography>
                      </Box>
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Typography variant="body1">{application.course.name}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {application.course.code}
                    </Typography>
                  </TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Grade fontSize="small" />
                      <Typography variant="body1">{application.student.gpa}</Typography>
                    </Box>
                  </TableCell>
                  <TableCell>{application.appliedDate}</TableCell>
                  <TableCell>
                    <Chip
                      label={application.status}
                      color={getStatusColor(application.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton
                      color="primary"
                      onClick={() => handleViewApplication(application)}
                    >
                      <Visibility />
                    </IconButton>
                    {application.status === 'pending' && (
                      <>
                        <IconButton
                          color="success"
                          onClick={() => handleStatusChange(application.id, 'approved')}
                        >
                          <CheckCircle />
                        </IconButton>
                        <IconButton
                          color="error"
                          onClick={() => handleStatusChange(application.id, 'rejected')}
                        >
                          <Cancel />
                        </IconButton>
                      </>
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
                    <Person />
                    Student Information
                  </Typography>
                  <Box sx={{ pl: 4 }}>
                    <Typography><strong>Name:</strong> {selectedApplication.student.name}</Typography>
                    <Typography><strong>Email:</strong> {selectedApplication.student.email}</Typography>
                    <Typography><strong>Phone:</strong> {selectedApplication.student.phone}</Typography>
                    <Typography><strong>GPA:</strong> {selectedApplication.student.gpa}</Typography>
                  </Box>
                </Grid>

                <Grid item xs={12} md={6}>
                  <Typography variant="h6" gutterBottom sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                    <School />
                    Course Information
                  </Typography>
                  <Box sx={{ pl: 4 }}>
                    <Typography><strong>Course:</strong> {selectedApplication.course.name}</Typography>
                    <Typography><strong>Code:</strong> {selectedApplication.course.code}</Typography>
                    <Typography><strong>Department:</strong> {selectedApplication.course.department}</Typography>
                    <Typography><strong>Applied Date:</strong> {selectedApplication.appliedDate}</Typography>
                  </Box>
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Documents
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
                  <TextField
                    fullWidth
                    multiline
                    rows={3}
                    value={selectedApplication.notes}
                    InputProps={{
                      readOnly: true,
                    }}
                  />
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Close</Button>
          {selectedApplication?.status === 'pending' && (
            <>
              <Button
                color="error"
                onClick={() => {
                  handleStatusChange(selectedApplication.id, 'rejected');
                  handleCloseDialog();
                }}
              >
                Reject
              </Button>
              <Button
                color="success"
                variant="contained"
                onClick={() => {
                  handleStatusChange(selectedApplication.id, 'approved');
                  handleCloseDialog();
                }}
              >
                Approve
              </Button>
            </>
          )}
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ViewApplications;
