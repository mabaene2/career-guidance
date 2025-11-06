import React from 'react';
import { Container, Typography, Box, Tabs, Tab } from '@mui/material';
import { useAuth } from '../context/AuthContext';
// Header/Footer provided by App Layout
import Dashboard from '../components/Company/Dashboard';
import PostJobs from '../components/Company/PostJobs';
import ViewApplicants from '../components/Company/ViewApplicants';

const CompanyDashboardPage = () => {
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
        return <PostJobs />;
      case 2:
        return <ViewApplicants />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Container maxWidth="xl" sx={{ flex: 1, py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Company Dashboard
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          Welcome back, {userProfile?.companyName || userProfile?.name || 'Company'}! Manage your job postings and find talent.
        </Typography>

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={activeTab} onChange={handleTabChange} aria-label="company dashboard tabs">
            <Tab label="Dashboard" />
            <Tab label="Post Jobs" />
            <Tab label="View Applicants" />
          </Tabs>
        </Box>

        {renderTabContent()}
      </Container>
    </Box>
  );
};

export default CompanyDashboardPage;
