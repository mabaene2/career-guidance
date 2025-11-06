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
  Rating,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Tabs,
  Tab,
  List,
  ListItem,
  ListItemText,
  Divider
} from '@mui/material';
// Icons removed
import { getMatchingJobsForStudent } from '../../utils/api';
import Loader from '../Shared/Loader';

const ViewApplicants = () => {
  const [jobs, setJobs] = useState([]);
  const [selectedJob, setSelectedJob] = useState(null);
  const [applicants, setApplicants] = useState([]);
  const [loading, setLoading] = useState(true);
  const [selectedApplicant, setSelectedApplicant] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [alert, setAlert] = useState(null);
  const [tabValue, setTabValue] = useState(0);
  const [feedback, setFeedback] = useState({
    rating: 0,
    comments: '',
    status: ''
  });

  useEffect(() => {
    // Replace with real API calls for jobs and applicants
    setJobs([]);
    setApplicants([]);
    setSelectedJob(null);
    setLoading(false);
  }, []);

  const handleJobSelect = (job) => {
    setSelectedJob(job);
    setTabValue(0);
  };

  const handleViewApplicant = (applicant) => {
    setSelectedApplicant(applicant);
    setFeedback({
      rating: applicant.rating || 0,
      comments: applicant.feedback || '',
      status: applicant.status
    });
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setSelectedApplicant(null);
    setFeedback({ rating: 0, comments: '', status: '' });
  };

  const handleStatusChange = (applicantId, newStatus) => {
    setApplicants(applicants.map(app =>
      app.id === applicantId ? { ...app, status: newStatus } : app
    ));
    setAlert({ type: 'success', message: `Applicant status updated to ${newStatus}!` });
    setTimeout(() => setAlert(null), 3000);
  };

  const handleSaveFeedback = () => {
    setApplicants(applicants.map(app =>
      app.id === selectedApplicant.id
        ? { ...app, rating: feedback.rating, feedback: feedback.comments, status: feedback.status }
        : app
    ));
    setAlert({ type: 'success', message: 'Feedback saved successfully!' });
    setTimeout(() => setAlert(null), 3000);
    handleCloseDialog();
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'shortlisted':
        return 'info';
      case 'interviewed':
        return 'warning';
      case 'accepted':
        return 'success';
      case 'rejected':
        return 'error';
      case 'pending':
        return 'default';
      default:
        return 'default';
    }
  };

  const filteredApplicants = selectedJob
    ? applicants.filter(app => app.jobId === selectedJob.id)
    : applicants;

  const getApplicantsByStatus = (status) => {
    return filteredApplicants.filter(app => app.status === status);
  };

  if (loading) {
    return <Loader text="Loading applicants..." />;
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        View Applicants
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Review and manage job applications
      </Typography>

      {alert && (
        <Alert severity={alert.type} sx={{ mb: 2 }}>
          {alert.message}
        </Alert>
      )}

      <Grid container spacing={3}>
        {/* Job Selection */}
        <Grid item xs={12} md={3}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Select Job
            </Typography>
            <Box sx={{ display: 'flex', flexDirection: 'column', gap: 1 }}>
              {jobs.map((job) => (
                <Button
                  key={job.id}
                  variant={selectedJob?.id === job.id ? 'contained' : 'outlined'}
                  onClick={() => handleJobSelect(job)}
                  fullWidth
                  sx={{ justifyContent: 'flex-start' }}
                >
                  {job.title}
                  <Chip
                    label={job.applicants}
                    size="small"
                    sx={{ ml: 'auto' }}
                  />
                </Button>
              ))}
            </Box>
          </Paper>
        </Grid>

        {/* Applicants List */}
        <Grid item xs={12} md={9}>
          <Paper elevation={2}>
            <Box sx={{ borderBottom: 1, borderColor: 'divider' }}>
              <Tabs value={tabValue} onChange={(e, newValue) => setTabValue(newValue)}>
                <Tab label={`All (${filteredApplicants.length})`} />
                <Tab label={`Pending (${getApplicantsByStatus('pending').length})`} />
                <Tab label={`Shortlisted (${getApplicantsByStatus('shortlisted').length})`} />
                <Tab label={`Interviewed (${getApplicantsByStatus('interviewed').length})`} />
              </Tabs>
            </Box>

            <TableContainer>
              <Table>
                <TableHead>
                  <TableRow>
                    <TableCell>Applicant</TableCell>
                    <TableCell>Applied Date</TableCell>
                    <TableCell>Rating</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Actions</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {(tabValue === 0 ? filteredApplicants :
                    tabValue === 1 ? getApplicantsByStatus('pending') :
                    tabValue === 2 ? getApplicantsByStatus('shortlisted') :
                    getApplicantsByStatus('interviewed')
                  ).map((applicant) => (
                    <TableRow key={applicant.id}>
                      <TableCell>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                          <Avatar>{applicant.name.charAt(0)}</Avatar>
                          <Box>
                            <Typography variant="body1">{applicant.name}</Typography>
                            <Typography variant="body2" color="text.secondary">
                              {applicant.email}
                            </Typography>
                          </Box>
                        </Box>
                      </TableCell>
                      <TableCell>{applicant.appliedDate}</TableCell>
                      <TableCell>
                        {applicant.rating > 0 && (
                          <Rating value={applicant.rating} readOnly size="small" />
                        )}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={applicant.status}
                          color={getStatusColor(applicant.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>
                        <Button
                          size="small"
                          variant="outlined"
                          onClick={() => handleViewApplicant(applicant)}
                        >
                          View Details
                        </Button>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>

      {/* Applicant Details Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          Applicant Details - {selectedApplicant?.name}
        </DialogTitle>
        <DialogContent>
          {selectedApplicant && (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={12} md={4}>
                  <Box sx={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 2 }}>
                    <Avatar sx={{ width: 80, height: 80, fontSize: '2rem' }}>
                      {selectedApplicant.name.charAt(0)}
                    </Avatar>
                    <Typography variant="h6">{selectedApplicant.name}</Typography>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2">{selectedApplicant.email}</Typography>
                    </Box>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <Typography variant="body2">{selectedApplicant.phone}</Typography>
                    </Box>
                  </Box>
                </Grid>

                <Grid item xs={12} md={8}>
                  <Typography variant="h6" gutterBottom>
                    Application Details
                  </Typography>
                  <Box sx={{ mb: 3 }}>
                    <Typography><strong>Applied:</strong> {selectedApplicant.appliedDate}</Typography>
                    <Typography><strong>Education:</strong> {selectedApplicant.profile.education}</Typography>
                    <Typography><strong>Experience:</strong> {selectedApplicant.profile.experience}</Typography>
                  </Box>

                  <Typography variant="h6" gutterBottom>
                    Skills
                  </Typography>
                  <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1, mb: 3 }}>
                    {selectedApplicant.profile.skills.map((skill) => (
                      <Chip key={skill} label={skill} size="small" />
                    ))}
                  </Box>

                  <Typography variant="h6" gutterBottom>
                    Documents
                  </Typography>
                  <Box sx={{ display: 'flex', gap: 2, mb: 3 }}>
                    <Button
                      variant="outlined"
                      onClick={() => console.log(`Download ${selectedApplicant.profile.resume}`)}
                    >
                      Resume
                    </Button>
                    <Button
                      variant="outlined"
                      onClick={() => console.log(`Download ${selectedApplicant.profile.coverLetter}`)}
                    >
                      Cover Letter
                    </Button>
                  </Box>

                  <Typography variant="h6" gutterBottom>
                    Matching Jobs (Based on Transcript)
                  </Typography>
                  <Box sx={{ mb: 3 }}>
                    <Typography variant="body2" color="text.secondary" gutterBottom>
                      Other job opportunities this candidate might be interested in:
                    </Typography>
                    <List dense>
                      <ListItem>
                        <ListItemText
                          primary="No matching jobs available yet"
                          secondary="This section will populate when matching data is available"
                        />
                      </ListItem>
                    </List>
                  </Box>

                  <Typography variant="h6" gutterBottom>
                    Feedback & Rating
                  </Typography>
                  <Box sx={{ mb: 2 }}>
                    <Typography variant="body2" gutterBottom>
                      Rate this candidate:
                    </Typography>
                    <Rating
                      value={feedback.rating}
                      onChange={(e, newValue) => setFeedback({ ...feedback, rating: newValue })}
                    />
                  </Box>

                  <TextField
                    label="Comments"
                    multiline
                    rows={3}
                    fullWidth
                    value={feedback.comments}
                    onChange={(e) => setFeedback({ ...feedback, comments: e.target.value })}
                    sx={{ mb: 2 }}
                  />

                  <FormControl fullWidth sx={{ mb: 2 }}>
                    <InputLabel>Status</InputLabel>
                    <Select
                      value={feedback.status}
                      label="Status"
                      onChange={(e) => setFeedback({ ...feedback, status: e.target.value })}
                    >
                      <MenuItem value="pending">Pending</MenuItem>
                      <MenuItem value="shortlisted">Shortlisted</MenuItem>
                      <MenuItem value="interviewed">Interviewed</MenuItem>
                      <MenuItem value="accepted">Accepted</MenuItem>
                      <MenuItem value="rejected">Rejected</MenuItem>
                    </Select>
                  </FormControl>
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSaveFeedback} variant="contained">
            Save Feedback
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ViewApplicants;
