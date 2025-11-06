import React from 'react';
import { Box, CircularProgress, Typography } from '@mui/material';

const Loader = ({ size = 40, text = 'Loading...' }) => {
  return (
    <Box
      sx={{
        display: 'flex',
        flexDirection: 'column',
        alignItems: 'center',
        justifyContent: 'center',
        minHeight: '200px',
        gap: 2
      }}
    >
      <CircularProgress size={size} />
      {text && (
        <Typography variant="body1" color="text.secondary">
          {text}
        </Typography>
      )}
    </Box>
  );
};

export default Loader;
