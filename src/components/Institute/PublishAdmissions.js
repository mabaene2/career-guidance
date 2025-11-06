import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Button,
  TextField,
  Grid,
  Card,
  CardContent,
  Chip,
  Alert,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions
} from '@mui/material';
// Icons removed
import Loader from '../Shared/Loader';

const PublishAdmissions = () => {
  const [admissions, setAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingAdmission, setEditingAdmission] = useState(null);
  const [alert, setAlert] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    courseId: '',
    description: '',
    requirements: '',
    deadline: '',
    startDate: '',
    capacity: '',
    status: 'draft'
  });

  useEffect(() => {
    // Replace with actual API calls
    setAdmissions([]);
    setLoading(false);
  }, []);

  const handleOpenDialog = (admission = null) => {
    if (admission) {
      setEditingAdmission(admission);
      setFormData({
        title: admission.title,
        courseId: admission.course || '',
        description: admission.description,
        requirements: admission.requirements,
        deadline: admission.deadline,
        startDate: admission.startDate,
        capacity: admission.capacity,
        status: admission.status
      });
    } else {
      setEditingAdmission(null);
      setFormData({
        title: '',
        courseId: '',
        description: '',
        requirements: '',
        deadline: '',
        startDate: '',
        capacity: '',
        status: 'draft'
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingAdmission(null);
    setFormData({
      title: '',
      courseId: '',
      description: '',
      requirements: '',
      deadline: '',
      startDate: '',
      capacity: '',
      status: 'draft'
    });
  };

  const handleSubmit = () => {
    if (editingAdmission) {
      // Update existing admission
      setAdmissions(admissions.map(adm =>
        adm.id === editingAdmission.id
          ? { ...adm, ...formData, course: formData.courseId }
          : adm
      ));
      setAlert({ type: 'success', message: 'Admission updated successfully!' });
    } else {
      // Add new admission
      const newAdmission = {
        id: admissions.length + 1,
        ...formData,
        course: formData.courseId,
        enrolled: 0,
        publishedDate: formData.status === 'published' ? new Date().toISOString().split('T')[0] : null
      };
      setAdmissions([...admissions, newAdmission]);
      setAlert({ type: 'success', message: 'Admission published successfully!' });
    }
    handleCloseDialog();
    setTimeout(() => setAlert(null), 3000);
  };

  const handleStatusChange = (id, newStatus) => {
    setAdmissions(admissions.map(adm =>
      adm.id === id ? { ...adm, status: newStatus } : adm
    ));
    setAlert({ type: 'success', message: `Admission ${newStatus} successfully!` });
    setTimeout(() => setAlert(null), 3000);
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'published':
        return 'success';
      case 'draft':
        return 'warning';
      case 'closed':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return <Loader text="Loading admissions..." />;
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Publish Admissions
        </Typography>
        <Button
          variant="contained"
          onClick={() => handleOpenDialog()}
        >
          Create Admission
        </Button>
      </Box>

      {alert && (
        <Alert severity={alert.type} sx={{ mb: 2 }}>
          {alert.message}
        </Alert>
      )}

      <Grid container spacing={3}>
        {admissions.map((admission) => (
          <Grid item xs={12} md={6} key={admission.id}>
            <Card elevation={2}>
              <CardContent>
                <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', mb: 2 }}>
                  <Typography variant="h6" sx={{ flex: 1 }}>
                    {admission.title}
                  </Typography>
                  <Chip
                    label={admission.status}
                    color={getStatusColor(admission.status)}
                    size="small"
                  />
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    {admission.course}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Deadline: {admission.deadline}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Typography variant="body2" color="text.secondary">
                    {admission.enrolled}/{admission.capacity} enrolled
                  </Typography>
                </Box>

                <Typography variant="body2" sx={{ mb: 2 }}>
                  {admission.description}
                </Typography>

                <Box sx={{ display: 'flex', gap: 1 }}>
                  <Button
                    size="small"
                    variant="outlined"
                    onClick={() => handleOpenDialog(admission)}
                  >
                    Edit
                  </Button>
                  {admission.status === 'draft' && (
                    <Button
                      size="small"
                      color="success"
                      variant="contained"
                      onClick={() => handleStatusChange(admission.id, 'published')}
                    >
                      Publish
                    </Button>
                  )}
                  {admission.status === 'published' && (
                    <Button
                      size="small"
                      color="error"
                      onClick={() => handleStatusChange(admission.id, 'closed')}
                    >
                      Close
                    </Button>
                  )}
                </Box>
              </CardContent>
            </Card>
          </Grid>
        ))}
      </Grid>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingAdmission ? 'Edit Admission' : 'Create New Admission'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Admission Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              fullWidth
              required
            />

            <FormControl fullWidth required>
              <InputLabel>Course</InputLabel>
              <Select
                value={formData.courseId}
                label="Course"
                onChange={(e) => setFormData({ ...formData, courseId: e.target.value })}
              >
                <MenuItem value="Computer Science">Computer Science</MenuItem>
                <MenuItem value="Business Administration">Business Administration</MenuItem>
                <MenuItem value="Mechanical Engineering">Mechanical Engineering</MenuItem>
                <MenuItem value="Psychology">Psychology</MenuItem>
              </Select>
            </FormControl>

            <TextField
              label="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              multiline
              rows={3}
              required
            />

            <TextField
              label="Requirements"
              value={formData.requirements}
              onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
              fullWidth
              multiline
              rows={2}
              required
            />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Application Deadline"
                  type="date"
                  value={formData.deadline}
                  onChange={(e) => setFormData({ ...formData, deadline: e.target.value })}
                  fullWidth
                  required
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Course Start Date"
                  type="date"
                  value={formData.startDate}
                  onChange={(e) => setFormData({ ...formData, startDate: e.target.value })}
                  fullWidth
                  required
                  InputLabelProps={{
                    shrink: true,
                  }}
                />
              </Grid>
            </Grid>

            <TextField
              label="Capacity"
              type="number"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
              fullWidth
              required
            />

            <FormControl fullWidth>
              <InputLabel>Status</InputLabel>
              <Select
                value={formData.status}
                label="Status"
                onChange={(e) => setFormData({ ...formData, status: e.target.value })}
              >
                <MenuItem value="draft">Draft</MenuItem>
                <MenuItem value="published">Published</MenuItem>
                <MenuItem value="closed">Closed</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingAdmission ? 'Update' : 'Create'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default PublishAdmissions;
