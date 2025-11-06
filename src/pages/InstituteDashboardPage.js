import React from 'react';
import { Container, Typography, Box, Tabs, Tab } from '@mui/material';
import { useAuth } from '../context/AuthContext';
// Header/Footer provided by App Layout
import Dashboard from '../components/Institute/Dashboard';
import ManageFaculties from '../components/Institute/ManageFaculties';
import ManageCourses from '../components/Institute/ManageCourses';
import ViewApplications from '../components/Institute/ViewApplications';
import PublishAdmissions from '../components/Institute/PublishAdmissions';

const InstituteDashboardPage = () => {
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
        return <ManageFaculties />;
      case 2:
        return <ManageCourses />;
      case 3:
        return <ViewApplications />;
      case 4:
        return <PublishAdmissions />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Container maxWidth="xl" sx={{ flex: 1, py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Institute Dashboard
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          Welcome back, {userProfile?.institutionName || userProfile?.name || 'Institution'}! Manage your courses and admissions.
        </Typography>

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={activeTab} onChange={handleTabChange} aria-label="institute dashboard tabs">
            <Tab label="Dashboard" />
            <Tab label="Faculties" />
            <Tab label="Courses" />
            <Tab label="Applications" />
            <Tab label="Admissions" />
          </Tabs>
        </Box>

        {renderTabContent()}
      </Container>
    </Box>
  );
};

export default InstituteDashboardPage;
