import React from 'react';
import { Container, Typography, Box, Tabs, Tab } from '@mui/material';
import { useAuth } from '../context/AuthContext';
// Header/Footer provided by App Layout
import Dashboard from '../components/Admin/Dashboard';
import ManageInstitutions from '../components/Admin/ManageInstitutions';
import ManageCompanies from '../components/Admin/ManageCompanies';
import Reports from '../components/Admin/Reports';

const AdminDashboardPage = () => {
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
        return <ManageInstitutions />;
      case 2:
        return <ManageCompanies />;
      case 3:
        return <Reports />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <Box sx={{ display: 'flex', flexDirection: 'column', minHeight: '100vh' }}>
      <Container maxWidth="xl" sx={{ flex: 1, py: 4 }}>
        <Typography variant="h4" gutterBottom>
          Admin Dashboard
        </Typography>
        <Typography variant="subtitle1" color="text.secondary" gutterBottom>
          Welcome back, {userProfile?.name || 'Administrator'}! Manage the platform from here.
        </Typography>

        <Box sx={{ borderBottom: 1, borderColor: 'divider', mb: 3 }}>
          <Tabs value={activeTab} onChange={handleTabChange} aria-label="admin dashboard tabs">
            <Tab label="Dashboard" />
            <Tab label="Institutions" />
            <Tab label="Companies" />
            <Tab label="Reports" />
          </Tabs>
        </Box>

        {renderTabContent()}
      </Container>
    </Box>
  );
};

export default AdminDashboardPage;
