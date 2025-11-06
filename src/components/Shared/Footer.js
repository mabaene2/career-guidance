import React from 'react';
import {
  Box,
  Container,
  Typography
} from '@mui/material';

const Footer = () => {
  return (
    <Box
      component="footer"
      sx={{
        bgcolor: 'primary.main',
        color: 'white',
        py: 2,
        mt: 'auto'
      }}
    >
      <Container maxWidth="lg">
        <Typography variant="body2" align="center">
          © 2024 Career Guidance Platform. All rights reserved.
        </Typography>
      </Container>
    </Box>
  );
};

export default Footer;
