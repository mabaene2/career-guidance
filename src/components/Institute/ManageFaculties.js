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
  Select
} from '@mui/material';
import {
  Edit,
  Delete,
  Add,
  Person
} from '@mui/icons-material';
import Loader from '../Shared/Loader';

const ManageFaculties = () => {
  const [faculties, setFaculties] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingFaculty, setEditingFaculty] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    department: '',
    designation: '',
    status: 'active'
  });
  const [alert, setAlert] = useState(null);

  useEffect(() => {
    // Mock data - replace with actual API calls
    const mockFaculties = [
      {
        id: 1,
        name: 'Dr. Sarah Johnson',
        email: 'sarah.johnson@university.edu',
        phone: '+1-555-0301',
        department: 'Computer Science',
        designation: 'Professor',
        status: 'active',
        joinedDate: '2020-08-15'
      },
      {
        id: 2,
        name: 'Prof. Michael Chen',
        email: 'michael.chen@university.edu',
        phone: '+1-555-0302',
        department: 'Business Administration',
        designation: 'Associate Professor',
        status: 'active',
        joinedDate: '2019-01-10'
      },
      {
        id: 3,
        name: 'Dr. Emily Davis',
        email: 'emily.davis@university.edu',
        phone: '+1-555-0303',
        department: 'Psychology',
        designation: 'Assistant Professor',
        status: 'active',
        joinedDate: '2021-09-01'
      }
    ];

    setTimeout(() => {
      setFaculties(mockFaculties);
      setLoading(false);
    }, 1000);
  }, []);

  const handleOpenDialog = (faculty = null) => {
    if (faculty) {
      setEditingFaculty(faculty);
      setFormData({
        name: faculty.name,
        email: faculty.email,
        phone: faculty.phone,
        department: faculty.department,
        designation: faculty.designation,
        status: faculty.status
      });
    } else {
      setEditingFaculty(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        department: '',
        designation: '',
        status: 'active'
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingFaculty(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      department: '',
      designation: '',
      status: 'active'
    });
  };

  const handleSubmit = () => {
    if (editingFaculty) {
      // Update existing faculty
      setFaculties(faculties.map(fac =>
        fac.id === editingFaculty.id
          ? { ...fac, ...formData }
          : fac
      ));
      setAlert({ type: 'success', message: 'Faculty updated successfully!' });
    } else {
      // Add new faculty
      const newFaculty = {
        id: faculties.length + 1,
        ...formData,
        joinedDate: new Date().toISOString().split('T')[0]
      };
      setFaculties([...faculties, newFaculty]);
      setAlert({ type: 'success', message: 'Faculty added successfully!' });
    }
    handleCloseDialog();
    setTimeout(() => setAlert(null), 3000);
  };

  const handleDelete = (id) => {
    setFaculties(faculties.filter(fac => fac.id !== id));
    setAlert({ type: 'success', message: 'Faculty deleted successfully!' });
    setTimeout(() => setAlert(null), 3000);
  };

  const handleStatusChange = (id, newStatus) => {
    setFaculties(faculties.map(fac =>
      fac.id === id ? { ...fac, status: newStatus } : fac
    ));
    setAlert({ type: 'success', message: `Faculty status updated successfully!` });
    setTimeout(() => setAlert(null), 3000);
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
    return <Loader text="Loading faculties..." />;
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Manage Faculty
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Add Faculty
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
                <TableCell>Name</TableCell>
                <TableCell>Email</TableCell>
                <TableCell>Department</TableCell>
                <TableCell>Designation</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Joined</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {faculties.map((faculty) => (
                <TableRow key={faculty.id}>
                  <TableCell>{faculty.name}</TableCell>
                  <TableCell>{faculty.email}</TableCell>
                  <TableCell>{faculty.department}</TableCell>
                  <TableCell>{faculty.designation}</TableCell>
                  <TableCell>
                    <Chip
                      label={faculty.status}
                      color={getStatusColor(faculty.status)}
                      size="small"
                      onClick={() => handleStatusChange(faculty.id, faculty.status === 'active' ? 'inactive' : 'active')}
                    />
                  </TableCell>
                  <TableCell>{faculty.joinedDate}</TableCell>
                  <TableCell>
                    <IconButton
                      color="primary"
                      onClick={() => handleOpenDialog(faculty)}
                    >
                      <Edit />
                    </IconButton>
                    <IconButton
                      color="error"
                      onClick={() => handleDelete(faculty.id)}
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
          {editingFaculty ? 'Edit Faculty' : 'Add New Faculty'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Full Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              fullWidth
              required
            />
            <TextField
              label="Phone"
              value={formData.phone}
              onChange={(e) => setFormData({ ...formData, phone: e.target.value })}
              fullWidth
              required
            />
            <FormControl fullWidth required>
              <InputLabel>Department</InputLabel>
              <Select
                value={formData.department}
                label="Department"
                onChange={(e) => setFormData({ ...formData, department: e.target.value })}
              >
                <MenuItem value="Computer Science">Computer Science</MenuItem>
                <MenuItem value="Business Administration">Business Administration</MenuItem>
                <MenuItem value="Psychology">Psychology</MenuItem>
                <MenuItem value="Mechanical Engineering">Mechanical Engineering</MenuItem>
                <MenuItem value="Mathematics">Mathematics</MenuItem>
              </Select>
            </FormControl>
            <FormControl fullWidth required>
              <InputLabel>Designation</InputLabel>
              <Select
                value={formData.designation}
                label="Designation"
                onChange={(e) => setFormData({ ...formData, designation: e.target.value })}
              >
                <MenuItem value="Professor">Professor</MenuItem>
                <MenuItem value="Associate Professor">Associate Professor</MenuItem>
                <MenuItem value="Assistant Professor">Assistant Professor</MenuItem>
                <MenuItem value="Lecturer">Lecturer</MenuItem>
                <MenuItem value="Instructor">Instructor</MenuItem>
              </Select>
            </FormControl>
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button onClick={handleSubmit} variant="contained">
            {editingFaculty ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ManageFaculties;
