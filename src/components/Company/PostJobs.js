import React, { useState } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Button,
  TextField,
  Grid,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Chip,
  Alert,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton
} from '@mui/material';
import {
  Add,
  Work,
  LocationOn,
  AttachMoney,
  Description,
  Delete,
  Edit,
  Preview
} from '@mui/icons-material';
import Loader from '../Shared/Loader';

const PostJobs = () => {
  const [jobs, setJobs] = useState([]);
  const [openDialog, setOpenDialog] = useState(false);
  const [editingJob, setEditingJob] = useState(null);
  const [alert, setAlert] = useState(null);
  const [formData, setFormData] = useState({
    title: '',
    department: '',
    location: '',
    type: '',
    salary: '',
    description: '',
    requirements: '',
    skills: [],
    skillInput: '',
    benefits: '',
    applicationDeadline: ''
  });

  const handleOpenDialog = (job = null) => {
    if (job) {
      setEditingJob(job);
      setFormData({
        title: job.title,
        department: job.department,
        location: job.location,
        type: job.type,
        salary: job.salary,
        description: job.description,
        requirements: job.requirements,
        skills: job.skills || [],
        skillInput: '',
        benefits: job.benefits,
        applicationDeadline: job.applicationDeadline
      });
    } else {
      setEditingJob(null);
      setFormData({
        title: '',
        department: '',
        location: '',
        type: '',
        salary: '',
        description: '',
        requirements: '',
        skills: [],
        skillInput: '',
        benefits: '',
        applicationDeadline: ''
      });
    }
    setOpenDialog(true);
  };

  const handleCloseDialog = () => {
    setOpenDialog(false);
    setEditingJob(null);
    setFormData({
      title: '',
      department: '',
      location: '',
      type: '',
      salary: '',
      description: '',
      requirements: '',
      skills: [],
      skillInput: '',
      benefits: '',
      applicationDeadline: ''
    });
  };

  const handleAddSkill = () => {
    if (formData.skillInput.trim() && !formData.skills.includes(formData.skillInput.trim())) {
      setFormData({
        ...formData,
        skills: [...formData.skills, formData.skillInput.trim()],
        skillInput: ''
      });
    }
  };

  const handleRemoveSkill = (skillToRemove) => {
    setFormData({
      ...formData,
      skills: formData.skills.filter(skill => skill !== skillToRemove)
    });
  };

  const handleSubmit = () => {
    if (editingJob) {
      // Update existing job
      setJobs(jobs.map(job =>
        job.id === editingJob.id
          ? { ...job, ...formData, updatedAt: new Date().toISOString() }
          : job
      ));
      setAlert({ type: 'success', message: 'Job updated successfully!' });
    } else {
      // Add new job
      const newJob = {
        id: Date.now(),
        ...formData,
        status: 'active',
        applicants: 0,
        postedAt: new Date().toISOString(),
        updatedAt: new Date().toISOString()
      };
      setJobs([...jobs, newJob]);
      setAlert({ type: 'success', message: 'Job posted successfully!' });
    }
    handleCloseDialog();
    setTimeout(() => setAlert(null), 3000);
  };

  const handleDeleteJob = (jobId) => {
    setJobs(jobs.filter(job => job.id !== jobId));
    setAlert({ type: 'success', message: 'Job deleted successfully!' });
    setTimeout(() => setAlert(null), 3000);
  };

  const handleToggleStatus = (jobId) => {
    setJobs(jobs.map(job =>
      job.id === jobId
        ? { ...job, status: job.status === 'active' ? 'closed' : 'active' }
        : job
    ));
  };

  return (
    <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
      <Box sx={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', mb: 3 }}>
        <Typography variant="h4">
          Post Jobs
        </Typography>
        <Button
          variant="contained"
          startIcon={<Add />}
          onClick={() => handleOpenDialog()}
        >
          Post New Job
        </Button>
      </Box>

      {alert && (
        <Alert severity={alert.type} sx={{ mb: 2 }}>
          {alert.message}
        </Alert>
      )}

      {/* Jobs List */}
      <Paper elevation={2} sx={{ p: 2 }}>
        <Typography variant="h6" gutterBottom>
          Your Job Postings ({jobs.length})
        </Typography>

        {jobs.length === 0 ? (
          <Typography variant="body2" color="text.secondary">
            No jobs posted yet. Click "Post New Job" to create your first job posting.
          </Typography>
        ) : (
          <List>
            {jobs.map((job) => (
              <ListItem key={job.id} divider>
                <ListItemText
                  primary={
                    <Box sx={{ display: 'flex', alignItems: 'center', gap: 2 }}>
                      <Typography variant="h6">{job.title}</Typography>
                      <Chip
                        label={job.status}
                        color={job.status === 'active' ? 'success' : 'error'}
                        size="small"
                      />
                    </Box>
                  }
                  secondary={
                    <Box>
                      <Typography variant="body2" color="text.secondary">
                        {job.department} • {job.location} • {job.type} • {job.salary}
                      </Typography>
                      <Typography variant="body2" color="text.secondary">
                        Posted: {new Date(job.postedAt).toLocaleDateString()} • {job.applicants} applicants
                      </Typography>
                    </Box>
                  }
                />
                <ListItemSecondaryAction>
                  <IconButton color="primary" onClick={() => handleOpenDialog(job)}>
                    <Edit />
                  </IconButton>
                  <IconButton
                    color={job.status === 'active' ? 'error' : 'success'}
                    onClick={() => handleToggleStatus(job.id)}
                  >
                    {job.status === 'active' ? <Work /> : <Preview />}
                  </IconButton>
                  <IconButton color="error" onClick={() => handleDeleteJob(job.id)}>
                    <Delete />
                  </IconButton>
                </ListItemSecondaryAction>
              </ListItem>
            ))}
          </List>
        )}
      </Paper>

      {/* Job Posting Dialog */}
      <Dialog open={openDialog} onClose={handleCloseDialog} maxWidth="md" fullWidth>
        <DialogTitle>
          {editingJob ? 'Edit Job Posting' : 'Post New Job'}
        </DialogTitle>
        <DialogContent>
          <Box sx={{ pt: 2, display: 'flex', flexDirection: 'column', gap: 2 }}>
            <TextField
              label="Job Title"
              value={formData.title}
              onChange={(e) => setFormData({ ...formData, title: e.target.value })}
              fullWidth
              required
            />

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Department</InputLabel>
                  <Select
                    value={formData.department}
                    label="Department"
                    onChange={(e) => setFormData({ ...formData, department: e.target.value })}
                  >
                    <MenuItem value="Engineering">Engineering</MenuItem>
                    <MenuItem value="Product">Product</MenuItem>
                    <MenuItem value="Design">Design</MenuItem>
                    <MenuItem value="Marketing">Marketing</MenuItem>
                    <MenuItem value="Sales">Sales</MenuItem>
                    <MenuItem value="HR">HR</MenuItem>
                    <MenuItem value="Finance">Finance</MenuItem>
                    <MenuItem value="Operations">Operations</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
              <Grid item xs={12} sm={6}>
                <FormControl fullWidth required>
                  <InputLabel>Job Type</InputLabel>
                  <Select
                    value={formData.type}
                    label="Job Type"
                    onChange={(e) => setFormData({ ...formData, type: e.target.value })}
                  >
                    <MenuItem value="Full-time">Full-time</MenuItem>
                    <MenuItem value="Part-time">Part-time</MenuItem>
                    <MenuItem value="Contract">Contract</MenuItem>
                    <MenuItem value="Internship">Internship</MenuItem>
                    <MenuItem value="Freelance">Freelance</MenuItem>
                  </Select>
                </FormControl>
              </Grid>
            </Grid>

            <Grid container spacing={2}>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Location"
                  value={formData.location}
                  onChange={(e) => setFormData({ ...formData, location: e.target.value })}
                  fullWidth
                  required
                  placeholder="e.g., New York, NY or Remote"
                />
              </Grid>
              <Grid item xs={12} sm={6}>
                <TextField
                  label="Salary Range"
                  value={formData.salary}
                  onChange={(e) => setFormData({ ...formData, salary: e.target.value })}
                  fullWidth
                  required
                  placeholder="e.g., $80,000 - $100,000/year"
                />
              </Grid>
            </Grid>

            <TextField
              label="Job Description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              fullWidth
              multiline
              rows={4}
              required
              placeholder="Describe the role, responsibilities, and what the candidate will be doing..."
            />

            <TextField
              label="Requirements"
              value={formData.requirements}
              onChange={(e) => setFormData({ ...formData, requirements: e.target.value })}
              fullWidth
              multiline
              rows={3}
              required
              placeholder="List the required qualifications, experience, and skills..."
            />

            <Box>
              <Typography variant="subtitle1" gutterBottom>
                Required Skills
              </Typography>
              <Box sx={{ display: 'flex', gap: 1, mb: 2 }}>
                <TextField
                  label="Add Skill"
                  value={formData.skillInput}
                  onChange={(e) => setFormData({ ...formData, skillInput: e.target.value })}
                  onKeyPress={(e) => e.key === 'Enter' && handleAddSkill()}
                  size="small"
                  sx={{ flex: 1 }}
                />
                <Button variant="outlined" onClick={handleAddSkill}>
                  Add
                </Button>
              </Box>
              <Box sx={{ display: 'flex', flexWrap: 'wrap', gap: 1 }}>
                {formData.skills.map((skill) => (
                  <Chip
                    key={skill}
                    label={skill}
                    onDelete={() => handleRemoveSkill(skill)}
                    size="small"
                  />
                ))}
              </Box>
            </Box>

            <TextField
              label="Benefits & Perks"
              value={formData.benefits}
              onChange={(e) => setFormData({ ...formData, benefits: e.target.value })}
              fullWidth
              multiline
              rows={2}
              placeholder="e.g., Health insurance, 401k, flexible hours, remote work..."
            />

            <TextField
              label="Application Deadline"
              type="date"
              value={formData.applicationDeadline}
              onChange={(e) => setFormData({ ...formData, applicationDeadline: e.target.value })}
              fullWidth
              InputLabelProps={{
                shrink: true,
              }}
            />
          </Box>
        </DialogContent>
        <DialogActions>
          <Button onClick={handleCloseDialog}>Cancel</Button>
          <Button
            onClick={handleSubmit}
            variant="contained"
            disabled={!formData.title || !formData.department || !formData.location || !formData.type || !formData.salary || !formData.description || !formData.requirements}
          >
            {editingJob ? 'Update Job' : 'Post Job'}
          </Button>
        </DialogActions>
      </Dialog>
    </Container>
  );
};

export default PostJobs;
