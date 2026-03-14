import React from 'react';
import { Routes, Route } from 'react-router-dom';
import { Box, AppBar, Toolbar, Typography, Container } from '@mui/material';
import { School as SchoolIcon } from '@mui/icons-material';
import Dashboard from './components/Dashboard';
import FichasPage from './pages/FichasPage';
import InstructoresPage from './pages/InstructoresPage';
import AmbientesPage from './pages/AmbientesPage';
import HorariosPage from './pages/HorariosPage';

function App() {
  return (
    <Box sx={{ flexGrow: 1 }}>
      <AppBar position="static">
        <Toolbar>
          <SchoolIcon sx={{ mr: 2 }} />
          <Typography variant="h6" component="div" sx={{ flexGrow: 1 }}>
            SENA - Gestión de Horarios
          </Typography>
        </Toolbar>
      </AppBar>
      
      <Container maxWidth="xl" sx={{ mt: 4, mb: 4 }}>
        <Routes>
          <Route path="/" element={<Dashboard />} />
          <Route path="/fichas" element={<FichasPage />} />
          <Route path="/instructores" element={<InstructoresPage />} />
          <Route path="/ambientes" element={<AmbientesPage />} />
          <Route path="/horarios" element={<HorariosPage />} />
          <Route path="/horarios/:fichaId" element={<HorariosPage />} />
        </Routes>
      </Container>
    </Box>
  );
}

export default App;

