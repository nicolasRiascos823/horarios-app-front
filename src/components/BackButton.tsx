import React from 'react';
import { Button, Box } from '@mui/material';
import { ArrowBack as ArrowBackIcon } from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';

interface BackButtonProps {
  to?: string;
  label?: string;
}

export const BackButton: React.FC<BackButtonProps> = ({ 
  to = '/', 
  label = 'Volver al Menú Principal' 
}) => {
  const navigate = useNavigate();

  return (
    <Box sx={{ mb: 2 }}>
      <Button
        variant="outlined"
        startIcon={<ArrowBackIcon />}
        onClick={() => navigate(to)}
        sx={{
          color: '#1976d2',
          borderColor: '#1976d2',
          '&:hover': {
            backgroundColor: '#e3f2fd',
            borderColor: '#1976d2'
          }
        }}
      >
        {label}
      </Button>
    </Box>
  );
};

