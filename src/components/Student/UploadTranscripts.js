import React, { useState } from 'react';
import {
  Container,
  Typography,
  Paper,
  Box,
  Button,
  List,
  ListItem,
  ListItemText,
  ListItemSecondaryAction,
  IconButton,
  Alert,
  LinearProgress,
  Chip,
  Grid,
  Card,
  CardContent
} from '@mui/material';
import {
  CloudUpload,
  Delete,
  CheckCircle,
  Error,
  Description,
  PictureAsPdf
} from '@mui/icons-material';

const UploadTranscripts = () => {
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [alert, setAlert] = useState(null);

  const allowedTypes = [
    'application/pdf',
    'image/jpeg',
    'image/jpg',
    'image/png',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document'
  ];

  const maxFileSize = 10 * 1024 * 1024; // 10MB

  const handleFileSelect = (event) => {
    const files = Array.from(event.target.files);

    for (const file of files) {
      if (!allowedTypes.includes(file.type)) {
        setAlert({
          type: 'error',
          message: `${file.name} is not a supported file type. Please upload PDF, DOC, DOCX, or image files.`
        });
        setTimeout(() => setAlert(null), 5000);
        return;
      }

      if (file.size > maxFileSize) {
        setAlert({
          type: 'error',
          message: `${file.name} is too large. Maximum file size is 10MB.`
        });
        setTimeout(() => setAlert(null), 5000);
        return;
      }
    }

    // Mock upload process
    setUploading(true);
    setTimeout(() => {
      const newFiles = files.map(file => ({
        id: Date.now() + Math.random(),
        name: file.name,
        size: file.size,
        type: file.type,
        status: 'uploaded',
        uploadedAt: new Date().toISOString()
      }));

      setUploadedFiles([...uploadedFiles, ...newFiles]);
      setUploading(false);
      setAlert({
        type: 'success',
        message: `${files.length} file(s) uploaded successfully!`
      });
      setTimeout(() => setAlert(null), 3000);
    }, 2000);
  };

  const handleDeleteFile = (fileId) => {
    setUploadedFiles(uploadedFiles.filter(file => file.id !== fileId));
    setAlert({
      type: 'success',
      message: 'File deleted successfully!'
    });
    setTimeout(() => setAlert(null), 3000);
  };

  const formatFileSize = (bytes) => {
    if (bytes === 0) return '0 Bytes';
    const k = 1024;
    const sizes = ['Bytes', 'KB', 'MB', 'GB'];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + ' ' + sizes[i];
  };

  const getFileIcon = (type) => {
    if (type === 'application/pdf') {
      return <PictureAsPdf color="error" />;
    }
    return <Description color="primary" />;
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'uploaded':
        return <CheckCircle color="success" />;
      case 'error':
        return <Error color="error" />;
      default:
        return null;
    }
  };

  return (
    <Container maxWidth="md" sx={{ mt: 4, mb: 4 }}>
      <Typography variant="h4" gutterBottom>
        Upload Transcripts & Documents
      </Typography>
      <Typography variant="subtitle1" color="text.secondary" gutterBottom>
        Upload your academic transcripts and supporting documents for course applications
      </Typography>

      {alert && (
        <Alert severity={alert.type} sx={{ mb: 2 }}>
          {alert.message}
        </Alert>
      )}

      <Grid container spacing={3}>
        <Grid item xs={12}>
          <Card elevation={2}>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Upload Documents
              </Typography>
              <Typography variant="body2" color="text.secondary" gutterBottom>
                Supported formats: PDF, DOC, DOCX, JPG, PNG (Max 10MB per file)
              </Typography>

              <Box sx={{ mt: 2 }}>
                <input
                  accept=".pdf,.doc,.docx,.jpg,.jpeg,.png"
                  style={{ display: 'none' }}
                  id="file-upload"
                  multiple
                  type="file"
                  onChange={handleFileSelect}
                  disabled={uploading}
                />
                <label htmlFor="file-upload">
                  <Button
                    variant="contained"
                    component="span"
                    startIcon={<CloudUpload />}
                    disabled={uploading}
                    fullWidth
                  >
                    {uploading ? 'Uploading...' : 'Choose Files'}
                  </Button>
                </label>
              </Box>

              {uploading && (
                <Box sx={{ mt: 2 }}>
                  <LinearProgress />
                  <Typography variant="body2" color="text.secondary" sx={{ mt: 1 }}>
                    Uploading files...
                  </Typography>
                </Box>
              )}
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12}>
          <Paper elevation={2}>
            <Box sx={{ p: 2 }}>
              <Typography variant="h6" gutterBottom>
                Uploaded Documents ({uploadedFiles.length})
              </Typography>

              {uploadedFiles.length === 0 ? (
                <Typography variant="body2" color="text.secondary">
                  No documents uploaded yet. Use the upload button above to add your transcripts and documents.
                </Typography>
              ) : (
                <List>
                  {uploadedFiles.map((file) => (
                    <ListItem key={file.id} divider>
                      <Box sx={{ display: 'flex', alignItems: 'center', mr: 2 }}>
                        {getFileIcon(file.type)}
                      </Box>
                      <ListItemText
                        primary={file.name}
                        secondary={
                          <Box>
                            <Typography variant="body2" color="text.secondary">
                              {formatFileSize(file.size)} • Uploaded {new Date(file.uploadedAt).toLocaleDateString()}
                            </Typography>
                          </Box>
                        }
                      />
                      <ListItemSecondaryAction>
                        <Box sx={{ display: 'flex', alignItems: 'center', gap: 1 }}>
                          {getStatusIcon(file.status)}
                          <Chip
                            label={file.status}
                            color={file.status === 'uploaded' ? 'success' : 'error'}
                            size="small"
                          />
                          <IconButton
                            edge="end"
                            color="error"
                            onClick={() => handleDeleteFile(file.id)}
                          >
                            <Delete />
                          </IconButton>
                        </Box>
                      </ListItemSecondaryAction>
                    </ListItem>
                  ))}
                </List>
              )}
            </Box>
          </Paper>
        </Grid>

        <Grid item xs={12}>
          <Paper elevation={2} sx={{ p: 2 }}>
            <Typography variant="h6" gutterBottom>
              Important Notes
            </Typography>
            <Box component="ul" sx={{ pl: 2 }}>
              <Typography component="li" variant="body2" sx={{ mb: 1 }}>
                Ensure all documents are clear and legible
              </Typography>
              <Typography component="li" variant="body2" sx={{ mb: 1 }}>
                Transcripts should include your complete academic history
              </Typography>
              <Typography component="li" variant="body2" sx={{ mb: 1 }}>
                Supporting documents may include recommendation letters, certificates, or portfolios
              </Typography>
              <Typography component="li" variant="body2" sx={{ mb: 1 }}>
                All uploads are securely stored and only accessible to relevant institutions
              </Typography>
              <Typography component="li" variant="body2">
                You can update or replace documents at any time before application deadlines
              </Typography>
            </Box>
          </Paper>
        </Grid>
      </Grid>
    </Container>
  );
};

export default UploadTranscripts;
