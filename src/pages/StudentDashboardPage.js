import React from 'react';
import { Container, Typography, Box, Tabs, Tab } from '@mui/material';
import { useAuth } from '../context/AuthContext';
// Header/Footer provided by App Layout
import Dashboard from '../components/Student/Dashboard';
import ApplyCourses from '../components/Student/ApplyCourses';
import ViewAdmissions from '../components/Student/ViewAdmissions';
import UploadTranscripts from '../components/Student/UploadTranscripts';
import JobApplications from '../components/Student/JobApplications';

const StudentDashboardPage = () => {
  const { userProfile } = useAuth();
  const [activeTab, setActiveTab] = React.useState(0);

  const handleTabChange = (event, newValue) => {
    setActiveTab(newValue);
  };

  const renderTabContent = () => {
    switch (activeTab) {
      case 0:
        return <Dashboard />;
      case 1:
        return <ApplyCourses />;
      case 2:
        return <ViewAdmissions />;
      case 3:
        return <UploadTranscripts />;
      case 4:
        return <JobApplications />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Container maxWidth="xl" sx={{ flex: 1, py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Student Dashboard
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          Welcome back, {userProfile?.name || 'Student'}! Explore courses and job opportunities.
        </Typography>

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={activeTab} onChange={handleTabChange} aria-label="student dashboard tabs">
            <Tab label="Dashboard" />
            <Tab label="Apply Courses" />
            <Tab label="View Admissions" />
            <Tab label="Upload Documents" />
            <Tab label="Job Applications" />
          </Tabs>
        </Box>

        {renderTabContent()}
      </Container>
    </Box>
  );
};

export default StudentDashboardPage;
