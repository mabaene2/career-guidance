import React, { useState, useEffect } from 'react';
import {
  Container,
  Typography,
  Paper,
  Grid,
  Card,
  CardContent,
  CardActions,
  Button,
  Chip,
  Box,
  TextField,
  InputAdornment,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Alert,
  Avatar
} from '@mui/material';
// Icons removed
import Loader from '../Shared/Loader';
import { studentAPI } from '../../utils/api';

const ApplyCourses = () => {
  const [admissions, setAdmissions] = useState([]);
  const [filteredAdmissions, setFilteredAdmissions] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('');
  const [selectedAdmission, setSelectedAdmission] = useState(null);
  const [openDialog, setOpenDialog] = useState(false);
  const [applicationForm, setApplicationForm] = useState({
    personalStatement: '',
    gpa: '',
    documents: []
  });
  const [alert, setAlert] = useState(null);

  // Map faculty name to a key for basic local eligibility hints (optional)
  const FACULTY_NAME_TO_KEY = {
    'FACULTY OF BUSINESS AND ACCOUNTING (FBA)': 'FBA',
    'FACULTY OF ENGINEERING AND TECHNOLOGY (FET)': 'FET',
    'FACULTY OF HEALTH AND EDUCATION (FHE)': 'FHE'
  };

  // Subject symbols selection
  const SUBJECTS = [
    'English',
    'Mathematics',
    'Science',
    'Social Studies',
    'Sesotho',
    'Accounting',
    'Business Studies'
  ];
  const SYMBOLS = ['A*', 'A', 'B', 'C', 'D'];

  const [subjectGrades, setSubjectGrades] = useState(() => {
    const initial = {};
    SUBJECTS.forEach((s) => { initial[s] = ''; });
    return initial;
  });

  const gradeToRank = (symbol) => {
    switch (symbol) {
      case 'A*': return 5;
      case 'A': return 4;
      case 'B': return 3;
      case 'C': return 2;
      case 'D': return 1;
      default: return 0;
    }
  };

  const countAtLeast = (minSymbol) => {
    const minRank = gradeToRank(minSymbol);
    return Object.values(subjectGrades).filter((g) => gradeToRank(g) >= minRank).length;
  };

  const hasAtLeastNSubjectsSelected = (n) => Object.values(subjectGrades).filter(Boolean).length >= n;
  const hasMin = (subject, minSymbol) => gradeToRank(subjectGrades[subject]) >= gradeToRank(minSymbol);
  const allGoodSymbols = () => {
    const selected = Object.values(subjectGrades).filter(Boolean);
    return selected.length >= 5 && selected.every((g) => gradeToRank(g) >= gradeToRank('C'));
  };

  const qualifiesForFaculty = (facultyKey) => {
    if (allGoodSymbols()) return true;
    if (!hasAtLeastNSubjectsSelected(5)) return false;
    if (countAtLeast('C') < 3) return false;
    if (facultyKey === 'FBA') return hasMin('Mathematics', 'C') && hasMin('English', 'D');
    if (facultyKey === 'FET') return hasMin('Mathematics', 'D') && hasMin('English', 'D');
    if (facultyKey === 'FHE') return hasMin('Mathematics', 'D') && hasMin('English', 'D') && hasMin('Science', 'D');
    return false;
  };

  const fetchCourses = async () => {
    try {
      setLoading(true);
      const { data } = await studentAPI.getAvailableCourses();
      const list = (data || []).map((c) => {
        const facultyName = c?.faculty?.name || c?.facultyName || '';
        const key = FACULTY_NAME_TO_KEY[facultyName] || null;
        return {
          id: c.id,
          title: c.name,
          institute: { name: c?.institution?.name || '', location: c?.institution?.location || '' },
          course: { name: c.name, department: facultyName, duration: c.duration || '' },
          details: {
            description: c.description || '',
            requirements: c.qualification || '',
            capacity: c.capacity || '',
            enrolled: c.enrolled || '',
            deadline: c.deadline || '',
            startDate: c.startDate || '',
            tuition: c.fees || ''
          },
          status: key ? (qualifiesForFaculty(key) ? 'open' : 'closed') : 'open',
          facultyKey: key,
          courseId: c.id,
          institutionId: c?.institutionId || (c?.faculty?.institutionId) || ''
        };
      });
      setAdmissions(list);
      setFilteredAdmissions(list);
    } catch (e) {
      console.error('Failed to load courses', e);
      setAdmissions([]);
      setFilteredAdmissions([]);
      setAlert({ type: 'error', message: 'Failed to load courses. Please try again.' });
      setTimeout(() => setAlert(null), 4000);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchCourses();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Re-evaluate eligibility hints when subject grades change
  useEffect(() => {
    if (!admissions || admissions.length === 0) return;
    const updated = admissions.map((a) => {
      if (!a.facultyKey) return a;
      return { ...a, status: qualifiesForFaculty(a.facultyKey) ? 'open' : 'closed' };
    });
    setAdmissions(updated);
    // keep current search/filter logic to recompute below
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [subjectGrades]);

  useEffect(() => {
    let filtered = admissions;

    if (searchTerm) {
      filtered = filtered.filter(admission =>
        admission.title.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admission.institute.name.toLowerCase().includes(searchTerm.toLowerCase()) ||
        admission.course.name.toLowerCase().includes(searchTerm.toLowerCase())
      );
    }

    if (selectedDepartment) {
      filtered = filtered.filter(admission =>
        admission.course.department === selectedDepartment
      );
    }

    setFilteredAdmissions(filtered);
  }, [searchTerm, selectedDepartment, admissions]);

  const handleApply = (admission) => {
    setSelectedAdmission(admission);
    setApplicationForm({
      personalStatement: '',
      gpa: '',
      documents: []
    });
    setOpenDialog(true);
  };

  const handleSubmitApplication = async () => {
    if (!selectedAdmission) return;
    try {
      setLoading(true);
      await studentAPI.submitApplication({
        courseId: selectedAdmission.courseId,
        institutionId: selectedAdmission.institutionId
      });
      setAlert({ type: 'success', message: 'Application submitted successfully.' });
      setOpenDialog(false);
    } catch (e) {
      const msg = e?.response?.data?.error || 'Failed to submit application.';
      setAlert({ type: 'error', message: msg });
    } finally {
      setLoading(false);
      setTimeout(() => setAlert(null), 4000);
    }
  };

  const handleFileUpload = (event) => {
    const files = Array.from(event.target.files);
    setApplicationForm({
      ...applicationForm,
      documents: [...applicationForm.documents, ...files]
    });
  };

  const removeDocument = (index) => {
    const newDocuments = applicationForm.documents.filter((_, i) => i !== index);
    setApplicationForm({
      ...applicationForm,
      documents: newDocuments
    });
  };

  if (loading) {
    return <Loader text="Loading available courses..." />;
  }

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Apply for Courses
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Browse and apply to available course admissions
      </Typography>

      {alert && (
        <Alert severity={alert.type} sx={{ mb: 2 }}>
          {alert.message}
        </Alert>
      )}

      {/* Subject Grades Selection */}
      <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
        <Typography variant="h6" gutterBottom>
          Enter your subject symbols (A*, A, B, C, D)
        </Typography>
        <Grid container spacing={2}>
          {SUBJECTS.map((subj) => (
            <Grid item xs={12} sm={6} md={3} key={subj}>
              <FormControl fullWidth>
                <InputLabel>{subj}</InputLabel>
                <Select
                  value={subjectGrades[subj]}
                  label={subj}
                  onChange={(e) => setSubjectGrades({ ...subjectGrades, [subj]: e.target.value })}
                >
                  <MenuItem value="">None</MenuItem>
                  {SYMBOLS.map((sym) => (
                    <MenuItem key={sym} value={sym}>{sym}</MenuItem>
                  ))}
                </Select>
              </FormControl>
            </Grid>
          ))}
        </Grid>
        <Box sx={{ mt: 2 }}>
          <Chip
            label={`Eligible: FBA ${qualifiesForFaculty('FBA') ? 'Yes' : 'No'} • FET ${qualifiesForFaculty('FET') ? 'Yes' : 'No'} • FHE ${qualifiesForFaculty('FHE') ? 'Yes' : 'No'}`}
            color="primary"
            variant="outlined"
          />
        </Box>
      </Paper>

      {/* Search and Filters */}
      <Paper elevation={2} sx={{ p: 2, mb: 3 }}>
        <Grid container spacing={2} alignItems="center">
          <Grid item xs={12} md={6}>
            <TextField
              fullWidth
              placeholder="Search courses or institutions..."
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              InputProps={{
                startAdornment: (
                  <InputAdornment position="start">
                    {/* icon removed */}
                  </InputAdornment>
                ),
              }}
            />
          </Grid>
          <Grid item xs={12} md={4}>
            <FormControl fullWidth>
              <InputLabel>Department</InputLabel>
              <Select
                value={selectedDepartment}
                label="Department"
                onChange={(e) => setSelectedDepartment(e.target.value)}
              >
                <MenuItem value="">All Departments</MenuItem>
                <MenuItem value={'FACULTY OF BUSINESS AND ACCOUNTING (FBA)'}>FACULTY OF BUSINESS AND ACCOUNTING (FBA)</MenuItem>
                <MenuItem value={'FACULTY OF ENGINEERING AND TECHNOLOGY (FET)'}>FACULTY OF ENGINEERING AND TECHNOLOGY (FET)</MenuItem>
                <MenuItem value={'FACULTY OF HEALTH AND EDUCATION (FHE)'}>FACULTY OF HEALTH AND EDUCATION (FHE)</MenuItem>
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} md={2}>
            <Typography variant="body2" color="text.secondary">
              {filteredAdmissions.length} courses found
            </Typography>
          </Grid>
        </Grid>
      </Paper>

      {/* Course Cards */}
      <Grid container spacing={3}>
        {filteredAdmissions.map((admission) => (
          <Grid item xs={12} md={6} lg={4} key={admission.id}>
            <Card elevation={2} sx={{ height: '100%', display: 'flex', flexDirection: 'column' }}>
              <CardContent sx={{ flex: 1 }}>
                <Box sx={{ display: 'flex', alignItems: 'center', mb: 2 }}>
                  <Avatar sx={{ mr: 2 }}>
                    {admission.institute.name.charAt(0)}
                  </Avatar>
                  <Box>
                    <Typography variant="h6">{admission.title}</Typography>
                    <Typography variant="body2" color="text.secondary">
                      {admission.institute.name}
                    </Typography>
                  </Box>
                </Box>

                <Box sx={{ mb: 2 }}>
                  <Chip
                    label={admission.course.department}
                    color="primary"
                    size="small"
                    sx={{ mr: 1 }}
                  />
                  <Chip
                    label={`${admission.course.duration}`}
                    variant="outlined"
                    size="small"
                  />
                  <Chip
                    label={admission.status === 'open' ? 'Eligible' : 'Not eligible'}
                    color={admission.status === 'open' ? 'success' : 'default'}
                    size="small"
                    sx={{ ml: 1 }}
                  />
                </Box>

                <Typography variant="body2" sx={{ mb: 2 }}>
                  {admission.details.description}
                </Typography>

                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    {admission.institute.location}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    Deadline: {admission.details.deadline}
                  </Typography>
                </Box>

                <Box sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                  <Typography variant="body2" color="text.secondary">
                    {admission.details.enrolled}/{admission.details.capacity} enrolled
                  </Typography>
                </Box>

                <Typography variant="body2" color="primary" sx={{ fontWeight: 'bold' }} />
              </CardContent>

              <CardActions>
                <Button
                  fullWidth
                  variant="contained"
                  onClick={() => handleApply(admission)}
                  disabled={admission.status !== 'open'}
                >
                  Apply Now
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>

      {/* Application Dialog */}
      <Dialog open={openDialog} onClose={() => setOpenDialog(false)} maxWidth="md" fullWidth>
        <DialogTitle>
          Apply for {selectedAdmission?.title}
        </DialogTitle>
        <DialogContent>
          {selectedAdmission && (
            <Box sx={{ pt: 2 }}>
              <Grid container spacing={3}>
                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Application Form
                  </Typography>
                </Grid>

                <Grid item xs={12} md={6}>
                  <TextField
                    fullWidth
                    label="Current GPA"
                    type="number"
                    inputProps={{ min: 0, max: 4, step: 0.1 }}
                    value={applicationForm.gpa}
                    onChange={(e) => setApplicationForm({ ...applicationForm, gpa: e.target.value })}
                    required
                  />
                </Grid>

                <Grid item xs={12}>
                  <TextField
                    fullWidth
                    label="Personal Statement"
                    multiline
                    rows={4}
                    placeholder="Tell us why you want to join this course..."
                    value={applicationForm.personalStatement}
                    onChange={(e) => setApplicationForm({ ...applicationForm, personalStatement: e.target.value })}
                    required
                  />
                </Grid>

                <Grid item xs={12}>
                  <Typography variant="h6" gutterBottom>
                    Required Documents
                  </Typography>
                  <Typography variant="body2" color="text.secondary" gutterBottom>
                    {selectedAdmission.details.requirements}
                  </Typography>

                  <Box sx={{ mt: 2 }}>
                    <input
                      accept=".pdf,.doc,.docx,.jpg,.png"
                      style={{ display: 'none' }}
                      id="document-upload"
                      multiple
                      type="file"
                      onChange={handleFileUpload}
                    />
                    <label htmlFor="document-upload">
                      <Button
                        variant="outlined"
                        component="span"
                      >
                        Upload Documents
                      </Button>
                    </label>
                  </Box>

                  {applicationForm.documents.length > 0 && (
                    <Box sx={{ mt: 2 }}>
                      <Typography variant="subtitle2" gutterBottom>
                        Uploaded Documents:
                      </Typography>
                      {applicationForm.documents.map((doc, index) => (
                        <Box key={index} sx={{ display: 'flex', alignItems: 'center', mb: 1 }}>
                          <Typography variant="body2" sx={{ flex: 1 }}>
                            {doc.name}
                          </Typography>
                          <Button
                            size="small"
                            color="error"
                            onClick={() => removeDocument(index)}
                          >
                            Remove
                          </Button>
                        </Box>
                      ))}
                    </Box>
                  )}
                </Grid>
              </Grid>
            </Box>
          )}
        </DialogContent>
        <DialogActions>
          <Button onClick={() => setOpenDialog(false)}>Cancel</Button>
          <Button
            onClick={handleSubmitApplication}
            variant="contained"
            disabled={!applicationForm.gpa || !applicationForm.personalStatement}
          >
            Submit Application
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default ApplyCourses;
