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
  Alert
} from '@mui/material';
import {
  Edit,
  Delete,
  Add,
  CheckCircle,
  Cancel
} from '@mui/icons-material';
// Import Firebase Firestore
import { collection, getDocs, updateDoc, doc, deleteDoc, addDoc } from 'firebase/firestore';
import { db } from '../../utils/firebase'; // Your Firebase config
import Loader from '../Shared/Loader';

const ManageInstitutions = () => {
  const [institutions, setInstitutions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingInstitution, setEditingInstitution] = useState(null);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    phone: '',
    address: '',
    status: 'pending'
  });
  const [alert, setAlert] = useState(null);

  // Fetch institutions from Firebase
  const fetchInstitutions = async () => {
    try {
      setLoading(true);
      const querySnapshot = await getDocs(collection(db, 'institutions'));
      const institutionsList = [];
      querySnapshot.forEach((doc) => {
        const institutionData = doc.data();
        institutionsList.push({
          id: doc.id,
          ...institutionData,
          createdAt: institutionData.createdAt ? institutionData.createdAt.toDate().toISOString().split('T')[0] : 'N/A'
        });
      });
      setInstitutions(institutionsList);
    } catch (error) {
      console.error('Failed to load institutions from Firebase:', error);
      setInstitutions([]);
      setAlert({ type: 'error', message: 'Failed to load institutions. Please try again.' });
      setTimeout(() => setAlert(null), 4000);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchInstitutions();
  }, []);

  const handleOpenDialog = (institution = null) => {
    if (institution) {
      setEditingInstitution(institution);
      setFormData({
        name: institution.name,
        email: institution.email,
        phone: institution.phone,
        address: institution.address,
        status: institution.status
      });
    } else {
      setEditingInstitution(null);
      setFormData({
        name: '',
        email: '',
        phone: '',
        address: '',
        status: 'pending'
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingInstitution(null);
    setFormData({
      name: '',
      email: '',
      phone: '',
      address: '',
      status: 'pending'
    });
  };

  const handleSubmit = () => {
    if (editingInstitution) {
      // Update existing institution
      setInstitutions(institutions.map(inst =>
        inst.id === editingInstitution.id
          ? { ...inst, ...formData }
          : inst
      ));
      setAlert({ type: 'success', message: 'Institution updated successfully!' });
    } else {
      // Add new institution
      const newInstitution = {
        id: institutions.length + 1,
        ...formData,
        createdAt: new Date().toISOString().split('T')[0]
      };
      setInstitutions([...institutions, newInstitution]);
      setAlert({ type: 'success', message: 'Institution added successfully!' });
    }
    handleCloseDialog();
    setTimeout(() => setAlert(null), 3000);
  };

  const handleDelete = (id) => {
    setInstitutions(institutions.filter(inst => inst.id !== id));
    setAlert({ type: 'success', message: 'Institution deleted successfully!' });
    setTimeout(() => setAlert(null), 3000);
  };

  const handleStatusChange = (id, newStatus) => {
    setInstitutions(institutions.map(inst =>
      inst.id === id ? { ...inst, status: newStatus } : inst
    ));
    setAlert({ type: 'success', message: `Institution ${newStatus} successfully!` });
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
    return <Loader text="Loading institutions..." />;
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Manage Institutions
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Add Institution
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
                <TableCell>Phone</TableCell>
                <TableCell>Address</TableCell>
                <TableCell>Status</TableCell>
                <TableCell>Created</TableCell>
                <TableCell>Actions</TableCell>
              </TableRow>
            </TableHead>
            <TableBody>
              {institutions.map((institution) => (
                <TableRow key={institution.id}>
                  <TableCell>{institution.name}</TableCell>
                  <TableCell>{institution.email}</TableCell>
                  <TableCell>{institution.phone}</TableCell>
                  <TableCell sx={{ maxWidth: 200, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                    {institution.address}
                  </TableCell>
                  <TableCell>
                    <Chip
                      label={institution.status}
                      color={getStatusColor(institution.status)}
                      size="small"
                    />
                  </TableCell>
                  <TableCell>{institution.createdAt}</TableCell>
                  <TableCell>
                    <IconButton
                      color="primary"
                      onClick={() => handleOpenDialog(institution)}
                    >
                      <Edit />
                    </IconButton>
                    {institution.status === 'pending' && (
                      <>
                        <IconButton
                          color="success"
                          onClick={() => handleStatusChange(institution.id, 'approved')}
                        >
                          <CheckCircle />
                        </IconButton>
                        <IconButton
                          color="error"
                          onClick={() => handleStatusChange(institution.id, 'rejected')}
                        >
                          <Cancel />
                        </IconButton>
                      </>
                    )}
                    <IconButton
                      color="error"
                      onClick={() => handleDelete(institution.id)}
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
          {editingInstitution ? 'Edit Institution' : 'Add New Institution'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Institution Name"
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
            <TextField
              label="Address"
              value={formData.address}
              onChange={(e) => setFormData({ ...formData, address: e.target.value })}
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
            {editingInstitution ? 'Update' : 'Add'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ManageInstitutions;
