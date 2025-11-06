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
  TextField,
  Box,
  Alert,
  MenuItem,
  FormControl,
  InputLabel,
  Select,
  LinearProgress
} from '@mui/material';
import {
  Edit,
  Delete,
  Add,
  School,
  People
} from '@mui/icons-material';
import Loader from '../Shared/Loader';
import { instituteAPI } from '../../utils/api';

const ManageCourses = () => {
  const [courses, setCourses] = useState([]);
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingCourse, setEditingCourse] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    description: '',
    facultyId: '',
    duration: '',
    qualification: '',
    fees: '',
    capacity: ''
  });
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    fetchCourses();
    fetchFaculties();
  }, []);

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const { data } = await instituteAPI.getCourses();
      setCourses(data);
    } catch (error) {
      console.error('Error fetching courses:', error);
      setAlert({ type: 'error', message: 'Failed to load courses' });
      setTimeout(() => setAlert(null), 3000);
    } finally {
      setLoading(false);
    }
  };

  const fetchFaculties = async () => {
    try {
      const { data } = await instituteAPI.getFaculties();
      setFaculties(data);
    } catch (error) {
      console.error('Error fetching faculties:', error);
    }
  };

  const handleOpenDialog = (course = null) => {
    if (course) {
      setEditingCourse(course);
      setFormData({
        name: course.name,
        description: course.description,
        facultyId: course.facultyId,
        duration: course.duration,
        qualification: course.qualification,
        fees: course.fees,
        capacity: course.capacity
      });
    } else {
      setEditingCourse(null);
      setFormData({
        name: '',
        description: '',
        facultyId: '',
        duration: '',
        qualification: '',
        fees: '',
        capacity: ''
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingCourse(null);
    setFormData({
      name: '',
      description: '',
      facultyId: '',
      duration: '',
      qualification: '',
      fees: '',
      capacity: ''
    });
  };

  const handleSubmit = async () => {
    try {
      if (editingCourse) {
        await instituteAPI.updateCourse(editingCourse.id, formData);
        setAlert({ type: 'success', message: 'Course updated successfully!' });
      } else {
        await instituteAPI.createCourse(formData);
        setAlert({ type: 'success', message: 'Course added successfully!' });
      }
      handleCloseDialog();
      fetchCourses();
      setTimeout(() => setAlert(null), 3000);
    } catch (error) {
      console.error('Error saving course:', error);
      setAlert({ type: 'error', message: 'Failed to save course' });
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const handleDelete = async (id) => {
    try {
      await instituteAPI.deleteCourse(id);
      setAlert({ type: 'success', message: 'Course deleted successfully!' });
      fetchCourses();
      setTimeout(() => setAlert(null), 3000);
    } catch (error) {
      console.error('Error deleting course:', error);
      setAlert({ type: 'error', message: 'Failed to delete course' });
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const handleStatusChange = async (id, newStatus) => {
    try {
      await instituteAPI.updateCourse(id, { status: newStatus });
      setAlert({ type: 'success', message: `Course status updated successfully!` });
      fetchCourses();
      setTimeout(() => setAlert(null), 3000);
    } catch (error) {
      console.error('Error updating course status:', error);
      setAlert({ type: 'error', message: 'Failed to update course status' });
      setTimeout(() => setAlert(null), 3000);
    }
  };

  const getStatusColor = (status) => {
    switch (status) {
      case 'active':
        return 'success';
      case 'inactive':
        return 'error';
      default:
        return 'default';
    }
  };

  if (loading) {
    return <Loader text="Loading courses..." />;
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Manage Courses
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Add Course
        </Button>
      </Box>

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
                <TableCell>Course Name</TableCell>
                <TableCell>Faculty</TableCell>
                <TableCell>Duration</TableCell>
                <TableCell>Fees</TableCell>
                <TableCell>Enrollment</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {courses.map((course) => (
                <TableRow key={course.id}>
                  <TableCell>{course.name}</TableCell>
                  <TableCell>{faculties.find(f => f.id === course.facultyId)?.name || 'N/A'}</TableCell>
                  <TableCell>{course.duration}</TableCell>
                  <TableCell>{course.fees ? `LSL ${course.fees}` : 'N/A'}</TableCell>
                  <TableCell>
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                      <People fontSize="small" />
                      <Typography variant="body2">
                        {course.enrolled || 0}/{course.capacity}
                      </Typography>
                      <LinearProgress
                        variant="determinate"
                        value={((course.enrolled || 0) / course.capacity) * 100}
                        sx={{ width: 60, height: 6 }}
                      />
                    </Box>
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={course.status || 'active'}
                      color={getStatusColor(course.status || 'active')}
                      size="small"
                      onClick={() => handleStatusChange(course.id, (course.status || 'active') === 'active' ? 'inactive' : 'active')}
                    />
                  </TableCell>
                  <TableCell>
                    <IconButton
                      color="primary"
                      onClick={() => handleOpenDialog(course)}
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      color="error"
                      onClick={() => handleDelete(course.id)}
                    >
                      <Delete />
                    </IconButton>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </TableContainer>
      </Paper>

      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingCourse ? 'Edit Course' : 'Add New Course'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Course Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Course Code"
              value={formData.code}
              onChange={(e) => setFormData({ ...formData, code: e.target.value })}
              fullWidth
              required
            />
            <FormControl fullWidth required>
              <InputLabel>Faculty</InputLabel>
              <Select
                value={formData.facultyId}
                label="Faculty"
                onChange={(e) => setFormData({ ...formData, facultyId: e.target.value })}
              >
                {faculties.map((faculty) => (
                  <MenuItem key={faculty.id} value={faculty.id}>
                    {faculty.name}
                  </MenuItem>
                ))}
              </Select>
            </FormControl>
            <TextField
              label="Qualification Requirements"
              value={formData.qualification}
              onChange={(e) => setFormData({ ...formData, qualification: e.target.value })}
              fullWidth
              placeholder="e.g., Mathematics, English, Science"
            />
            <TextField
              label="Fees (LSL)"
              type="number"
              value={formData.fees}
              onChange={(e) => setFormData({ ...formData, fees: e.target.value })}
              fullWidth
            />
            <FormControl fullWidth required>
              <InputLabel>Duration</InputLabel>
              <Select
                value={formData.duration}
                label="Duration"
                onChange={(e) => setFormData({ ...formData, duration: e.target.value })}
              >
                <MenuItem value="2 years">2 years</MenuItem>
                <MenuItem value="3 years">3 years</MenuItem>
                <MenuItem value="4 years">4 years</MenuItem>
                <MenuItem value="5 years">5 years</MenuItem>
              </Select>
            </FormControl>
            <TextField
              label="Capacity"
              type="number"
              value={formData.capacity}
              onChange={(e) => setFormData({ ...formData, capacity: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              multiline
              rows={3}
              required
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingCourse ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ManageCourses;
