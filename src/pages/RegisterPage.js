import React, { useState } from 'react';
import {
  Container,
  Paper,
  Typography,
  TextField,
  Button,
  Box,
  Alert,
  Link,
  Grid,
  Avatar,
  Checkbox,
  FormControlLabel,
  Stepper,
  Step,
  StepLabel,
  Divider
} from '@mui/material';
import {
  PersonAddOutlined,
  Google,
  Facebook,
  Apple
} from '@mui/icons-material';
import { useNavigate, Link as RouterLink } from 'react-router-dom';
import { useAuth } from '../context/AuthContext';
import Loader from '../components/Shared/Loader';

const steps = ['Account Type', 'Personal Info', 'Verification'];

const RegisterPage = () => {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [activeStep, setActiveStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [alert, setAlert] = useState(null);
  const [formData, setFormData] = useState({
    role: '',
    firstName: '',
    lastName: '',
    email: '',
    password: '',
    confirmPassword: '',
    phone: '',
    institutionName: '',
    companyName: '',
    agreeToTerms: false
  });

  const handleChange = (e) => {
    const { name, value, checked } = e.target;
    setFormData({
      ...formData,
      [name]: name === 'agreeToTerms' ? checked : value
    });
  };

  const handleNext = () => {
    if (activeStep === 0 && !formData.role) {
      setAlert({ type: 'error', message: 'Please select an account type.' });
      return;
    }
    if (activeStep === 1) {
      if (!formData.firstName || !formData.lastName || !formData.email || !formData.password) {
        setAlert({ type: 'error', message: 'Please fill in all required fields.' });
        return;
      }
      if (formData.password !== formData.confirmPassword) {
        setAlert({ type: 'error', message: 'Passwords do not match.' });
        return;
      }
      if (formData.password.length < 8) {
        setAlert({ type: 'error', message: 'Password must be at least 8 characters long.' });
        return;
      }
    }
    if (activeStep === 2 && !formData.agreeToTerms) {
      setAlert({ type: 'error', message: 'Please agree to the terms and conditions.' });
      return;
    }
    setAlert(null);
    setActiveStep((prevStep) => prevStep + 1);
  };

  const handleBack = () => {
    setActiveStep((prevStep) => prevStep - 1);
  };

  const handleSubmit = async () => {
    setLoading(true);
    setAlert(null);

    try {
      await register(formData.email, formData.password, formData);
      setAlert({ type: 'success', message: 'Registration successful! Welcome to Career Guidance Platform.' });

      // Redirect to appropriate dashboard based on role
      setTimeout(() => {
        switch (formData.role) {
          case 'admin':
            navigate('/admin/dashboard');
            break;
          case 'institute':
            navigate('/institute/dashboard');
            break;
          case 'student':
            navigate('/student/dashboard');
            break;
          case 'company':
            navigate('/company/dashboard');
            break;
          default:
            navigate('/login');
        }
      }, 2000);

    } catch (error) {
      console.error('Registration error:', error);
      setAlert({ type: 'error', message: 'Registration failed. Please try again.' });
    } finally {
      setLoading(false);
    }
  };

  const handleSocialRegister = (provider) => {
    // Mock social registration
    setAlert({ type: 'info', message: `${provider} registration not implemented yet.` });
    setTimeout(() => setAlert(null), 3000);
  };

  const renderStepContent = (step) => {
    switch (step) {
      case 0:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Choose Your Account Type
            </Typography>
            <Typography variant="body2" color="text.secondary" sx={{ mb: 3 }}>
              Select the type of account that best describes you.
            </Typography>
            <Grid container spacing={2}>
              {[
                { value: 'student', label: 'Student', description: 'Apply for courses and jobs' },
                { value: 'institute', label: 'Educational Institute', description: 'Manage courses and admissions' },
                { value: 'company', label: 'Company', description: 'Post jobs and hire talent' },
                { value: 'admin', label: 'Administrator', description: 'Manage the platform' }
              ].map((option) => (
                <Grid item xs={12} sm={6} key={option.value}>
                  <Paper
                    elevation={formData.role === option.value ? 4 : 1}
                    sx={{
                      p: 2,
                      cursor: 'pointer',
                      border: formData.role === option.value ? '2px solid' : '1px solid',
                      borderColor: formData.role === option.value ? 'primary.main' : 'divider',
                      '&:hover': { elevation: 2 }
                    }}
                    onClick={() => setFormData({ ...formData, role: option.value })}
                  >
                    <Typography variant="h6">{option.label}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {option.description}
                    </Typography>
                  </Paper>
                </Grid>
              ))}
            </Grid>
          </Box>
        );
      case 1:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Personal Information
            </Typography>
            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  label="First Name"
                  name="firstName"
                  value={formData.firstName}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  label="Last Name"
                  name="lastName"
                  value={formData.lastName}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  required
                  fullWidth
                  label="Email Address"
                  name="email"
                  type="email"
                  value={formData.email}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12}>
                <TextField
                  fullWidth
                  label="Phone Number"
                  name="phone"
                  value={formData.phone}
                  onChange={handleChange}
                />
              </Grid>
              {(formData.role === 'institute' || formData.role === 'company') && (
                <Grid item xs={12}>
                  <TextField
                    required
                    fullWidth
                    label={formData.role === 'institute' ? 'Institution Name' : 'Company Name'}
                    name={formData.role === 'institute' ? 'institutionName' : 'companyName'}
                    value={formData.role === 'institute' ? formData.institutionName : formData.companyName}
                    onChange={handleChange}
                  />
                </Grid>
              )}
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  label="Password"
                  name="password"
                  type="password"
                  value={formData.password}
                  onChange={handleChange}
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  required
                  fullWidth
                  label="Confirm Password"
                  name="confirmPassword"
                  type="password"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                />
              </Grid>
            </Grid>
          </Box>
        );
      case 2:
        return (
          <Box sx={{ mt: 2 }}>
            <Typography variant="h6" gutterBottom>
              Verification & Terms
            </Typography>
            <Box sx={{ mb: 3 }}>
              <Typography variant="body2" color="text.secondary" sx={{ mb: 2 }}>
                Please review and accept our terms and conditions to complete your registration.
              </Typography>
              <FormControlLabel
                control={
                  <Checkbox
                    checked={formData.agreeToTerms}
                    onChange={handleChange}
                    name="agreeToTerms"
                    color="primary"
                  />
                }
                label={
                  <Typography variant="body2">
                    I agree to the{' '}
                    <Link href="#" target="_blank">
                      Terms and Conditions
                    </Link>
                    {' '}and{' '}
                    <Link href="#" target="_blank">
                      Privacy Policy
                    </Link>
                  </Typography>
                }
              />
            </Box>

            <Divider sx={{ my: 3 }} />

            <Typography variant="h6" gutterBottom>
              Account Summary
            </Typography>
            <Box sx={{ pl: 2 }}>
              <Typography><strong>Role:</strong> {formData.role}</Typography>
              <Typography><strong>Name:</strong> {formData.firstName} {formData.lastName}</Typography>
              <Typography><strong>Email:</strong> {formData.email}</Typography>
              {formData.institutionName && <Typography><strong>Institution:</strong> {formData.institutionName}</Typography>}
              {formData.companyName && <Typography><strong>Company:</strong> {formData.companyName}</Typography>}
            </Box>
          </Box>
        );
      default:
        return null;
    }
  };

  if (loading) {
    return <Loader text="Creating your account..." />;
  }

  return (
    <Container component="main" maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Paper elevation={3} sx={{ p: 4 }}>
        <Box sx={{ display: 'flex', alignItems: 'center', mb: 3 }}>
          <Avatar sx={{ mr: 2, bgcolor: 'primary.main' }}>
            <PersonAddOutlined />
          </Avatar>
          <Typography component="h1" variant="h4">
            Create Account
          </Typography>
        </Box>

        <Stepper activeStep={activeStep} sx={{ mb: 4 }}>
          {steps.map((label) => (
            <Step key={label}>
              <StepLabel>{label}</StepLabel>
            </Step>
          ))}
        </Stepper>

        {alert && (
          <Alert severity={alert.type} sx={{ mb: 2 }}>
            {alert.message}
          </Alert>
        )}

        {renderStepContent(activeStep)}

        <Box sx={{ display: 'flex', justifyContent: 'space-between', mt: 4 }}>
          <Button
            disabled={activeStep === 0}
            onClick={handleBack}
          >
            Back
          </Button>
          <Button
            variant="contained"
            onClick={activeStep === steps.length - 1 ? handleSubmit : handleNext}
          >
            {activeStep === steps.length - 1 ? 'Create Account' : 'Next'}
          </Button>
        </Box>

        {activeStep === 0 && (
          <>
            <Divider sx={{ my: 3 }}>or</Divider>
            <Grid container spacing={2}>
              <Grid item xs={12}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<Google />}
                  onClick={() => handleSocialRegister('Google')}
                >
                  Continue with Google
                </Button>
              </Grid>
              <Grid item xs={12}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<Facebook />}
                  onClick={() => handleSocialRegister('Facebook')}
                >
                  Continue with Facebook
                </Button>
              </Grid>
              <Grid item xs={12}>
                <Button
                  fullWidth
                  variant="outlined"
                  startIcon={<Apple />}
                  onClick={() => handleSocialRegister('Apple')}
                >
                  Continue with Apple
                </Button>
              </Grid>
            </Grid>
          </>
        )}

        <Box sx={{ mt: 3, textAlign: 'center' }}>
          <Typography variant="body2">
            Already have an account?{' '}
            <Link component={RouterLink} to="/login" variant="body2">
              Sign in here
            </Link>
          </Typography>
        </Box>
      </Paper>
    </Container>
  );
};

export default RegisterPage;
