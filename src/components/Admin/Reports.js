import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  Box,
  Button,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Chip,
  Select,
  MenuItem,
  FormControl,
  InputLabel
} from '@mui/material';
import {
  Download,
  TrendingUp,
  People,
  School,
  Business,
  Assignment
} from '@mui/icons-material';
import Loader from '../Shared/Loader';

const Reports = () => {
  const [loading, setLoading] = useState(true);
  const [reportData, setReportData] = useState(null);
  const [selectedPeriod, setSelectedPeriod] = useState('month');

  useEffect(() => {
    // Mock data - replace with actual API calls
    const mockReportData = {
      overview: {
        totalUsers: 540,
        totalInstitutions: 25,
        totalCompanies: 15,
        totalApplications: 120,
        activeUsers: 320,
        newRegistrations: 45
      },
      userGrowth: [
        { month: 'Jan', users: 400, institutions: 20, companies: 10 },
        { month: 'Feb', users: 420, institutions: 22, companies: 12 },
        { month: 'Mar', users: 450, institutions: 23, companies: 13 },
        { month: 'Apr', users: 480, institutions: 24, companies: 14 },
        { month: 'May', users: 520, institutions: 25, companies: 15 },
        { month: 'Jun', users: 540, institutions: 25, companies: 15 }
      ],
      topInstitutions: [
        { name: 'Tech University', applications: 45, students: 120 },
        { name: 'Business College', applications: 32, students: 95 },
        { name: 'Medical Institute', applications: 28, students: 85 },
        { name: 'Engineering Academy', applications: 25, students: 78 },
        { name: 'Liberal Arts College', applications: 20, students: 65 }
      ],
      recentApplications: [
        { id: 1, student: 'John Doe', institution: 'Tech University', course: 'Computer Science', status: 'pending', date: '2024-01-15' },
        { id: 2, student: 'Jane Smith', institution: 'Business College', course: 'MBA', status: 'approved', date: '2024-01-14' },
        { id: 3, student: 'Bob Johnson', institution: 'Medical Institute', course: 'Medicine', status: 'rejected', date: '2024-01-13' },
        { id: 4, student: 'Alice Brown', institution: 'Engineering Academy', course: 'Mechanical Engineering', status: 'pending', date: '2024-01-12' },
        { id: 5, student: 'Charlie Wilson', institution: 'Liberal Arts College', course: 'Psychology', status: 'approved', date: '2024-01-11' }
      ]
    };

    setTimeout(() => {
      setReportData(mockReportData);
      setLoading(false);
    }, 1000);
  }, [selectedPeriod]);

  const handleExportReport = (type) => {
    // Mock export functionality
    console.log(`Exporting ${type} report...`);
    // In real implementation, this would generate and download a PDF/Excel file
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
    return <Loader text="Loading reports..." />;
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Reports & Analytics
        </Typography>
        <Box sx={{ display: 'flex', gap: 2 }}>
          <FormControl size="small" sx={{ minWidth: 120 }}>
            <InputLabel>Period</InputLabel>
            <Select
              value={selectedPeriod}
              label="Period"
              onChange={(e) => setSelectedPeriod(e.target.value)}
            >
              <MenuItem value="week">This Week</MenuItem>
              <MenuItem value="month">This Month</MenuItem>
              <MenuItem value="quarter">This Quarter</MenuItem>
              <MenuItem value="year">This Year</MenuItem>
            </Select>
          </FormControl>
          <Button
            variant="outlined"
            startIcon={<Download />}
            onClick={() => handleExportReport('summary')}
          >
            Export Summary
          </Button>
          <Button
            variant="contained"
            startIcon={<Download />}
            onClick={() => handleExportReport('detailed')}
          >
            Export Detailed
          </Button>
        </Box>
      </Box>

      {/* Overview Cards */}
      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <People color="primary" sx={{ mr: 1 }} />
                <Typography variant="h6">Total Users</Typography>
              </Box>
              <Typography variant="h4" color="primary.main" sx={{ fontWeight: 'bold' }}>
                {reportData.overview.totalUsers}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                +{reportData.overview.newRegistrations} new this {selectedPeriod}
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <School color="secondary" sx={{ mr: 1 }} />
                <Typography variant="h6">Institutions</Typography>
              </Box>
              <Typography variant="h4" color="secondary.main" sx={{ fontWeight: 'bold' }}>
                {reportData.overview.totalInstitutions}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active educational partners
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Business color="success" sx={{ mr: 1 }} />
                <Typography variant="h6">Companies</Typography>
              </Box>
              <Typography variant="h4" color="success.main" sx={{ fontWeight: 'bold' }}>
                {reportData.overview.totalCompanies}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Active corporate partners
              </Typography>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} sm={6} md={3}>
          <Card elevation={2}>
            <CardContent>
              <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                <Assignment color="warning" sx={{ mr: 1 }} />
                <Typography variant="h6">Applications</Typography>
              </Box>
              <Typography variant="h4" color="warning.main" sx={{ fontWeight: 'bold' }}>
                {reportData.overview.totalApplications}
              </Typography>
              <Typography variant="body2" color="text.secondary">
                Total course applications
              </Typography>
            </CardContent>
          </Card>
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        {/* Top Institutions */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Top Performing Institutions
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Institution</TableCell>
                    <TableCell align="right">Applications</TableCell>
                    <TableCell align="right">Students</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reportData.topInstitutions.map((institution, index) => (
                    <TableRow key={index}>
                      <TableCell>{institution.name}</TableCell>
                      <TableCell align="right">{institution.applications}</TableCell>
                      <TableCell align="right">{institution.students}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>

        {/* Recent Applications */}
        <Grid item xs={12} md={6}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Recent Applications
            </Typography>
            <TableContainer>
              <Table size="small">
                <TableHead>
                  <TableRow>
                    <TableCell>Student</TableCell>
                    <TableCell>Institution</TableCell>
                    <TableCell>Status</TableCell>
                    <TableCell>Date</TableCell>
                  </TableRow>
                </TableHead>
                <TableBody>
                  {reportData.recentApplications.map((application) => (
                    <TableRow key={application.id}>
                      <TableCell>{application.student}</TableCell>
                      <TableCell sx={{ maxWidth: 150, overflow: 'hidden', textOverflow: 'ellipsis' }}>
                        {application.institution}
                      </TableCell>
                      <TableCell>
                        <Chip
                          label={application.status}
                          color={getStatusColor(application.status)}
                          size="small"
                        />
                      </TableCell>
                      <TableCell>{application.date}</TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </TableContainer>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default Reports;
