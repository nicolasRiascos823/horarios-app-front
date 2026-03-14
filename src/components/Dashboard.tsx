import React, { useState, useEffect } from 'react';
import {
  Box,
  Grid,
  Card,
  CardContent,
  Typography,
  Button,
  Chip,
  CircularProgress,
  Alert
} from '@mui/material';
import {
  School as SchoolIcon,
  Person as PersonIcon,
  Room as RoomIcon,
  Schedule as ScheduleIcon,
  Download as DownloadIcon
} from '@mui/icons-material';
import { useNavigate } from 'react-router-dom';
import { fichasService, instructoresService, ambientesService, horariosService, pdfService } from '../services/api';

interface DashboardStats {
  totalFichas: number;
  totalInstructores: number;
  totalAmbientes: number;
  totalHorarios: number;
  fichasActivas: number;
  instructoresActivos: number;
  ambientesActivos: number;
}

const Dashboard: React.FC = () => {
  const navigate = useNavigate();
  const [stats, setStats] = useState<DashboardStats>({
    totalFichas: 0,
    totalInstructores: 0,
    totalAmbientes: 0,
    totalHorarios: 0,
    fichasActivas: 0,
    instructoresActivos: 0,
    ambientesActivos: 0
  });
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    loadDashboardData();
  }, []);

  const handleDownloadPdf = async () => {
    try {
      setLoading(true);
      const response = await pdfService.downloadHorariosPdf();
      
      // Crear blob y descargar
      const blob = new Blob([response.data], { type: 'application/pdf' });
      const url = window.URL.createObjectURL(blob);
      const link = document.createElement('a');
      link.href = url;
      link.download = `horarios-sena-${new Date().toISOString().split('T')[0]}.pdf`;
      document.body.appendChild(link);
      link.click();
      document.body.removeChild(link);
      window.URL.revokeObjectURL(url);
    } catch (error) {
      console.error('Error al descargar PDF:', error);
      setError('Error al generar el PDF');
    } finally {
      setLoading(false);
    }
  };

  const loadDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      const [fichasRes, instructoresRes, ambientesRes, horariosRes] = await Promise.all([
        fichasService.getAll(),
        instructoresService.getAll(),
        ambientesService.getAll(),
        horariosService.getAll()
      ]);

      const fichas = fichasRes.data.data;
      const instructores = instructoresRes.data.data;
      const ambientes = ambientesRes.data.data;
      const horarios = horariosRes.data.data;

      setStats({
        totalFichas: fichas.length,
        totalInstructores: instructores.length,
        totalAmbientes: ambientes.length,
        totalHorarios: horarios.length,
        fichasActivas: fichas.length, // Todas las fichas están activas por defecto
        instructoresActivos: instructores.filter(i => i.activo).length,
        ambientesActivos: ambientes.filter(a => a.activo).length
      });
    } catch (err) {
      console.error('Error al cargar datos del dashboard:', err);
      setError('Error al cargar los datos del dashboard');
    } finally {
      setLoading(false);
    }
  };

  const StatCard: React.FC<{
    title: string;
    value: number;
    icon: React.ReactNode;
    color: string;
    onClick?: () => void;
  }> = ({ title, value, icon, color, onClick }) => (
    <Card 
      sx={{ 
        height: '100%', 
        cursor: onClick ? 'pointer' : 'default',
        transition: 'transform 0.2s',
        '&:hover': onClick ? { transform: 'translateY(-4px)' } : {}
      }}
      onClick={onClick}
    >
      <CardContent>
        <Box display="flex" alignItems="center" justifyContent="space-between">
          <Box>
            <Typography color="textSecondary" gutterBottom variant="h6">
              {title}
            </Typography>
            <Typography variant="h4" component="div" color={color}>
              {value}
            </Typography>
          </Box>
          <Box color={color}>
            {icon}
          </Box>
        </Box>
      </CardContent>
    </Card>
  );

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  if (error) {
    return (
      <Alert severity="error" sx={{ mb: 2 }}>
        {error}
      </Alert>
    );
  }

  return (
    <Box>
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={2}>
        <Typography variant="h4">
          Dashboard - Sistema de Horarios SENA
        </Typography>
        <Button
          variant="contained"
          startIcon={<DownloadIcon />}
          onClick={handleDownloadPdf}
          disabled={loading}
          sx={{
            backgroundColor: '#1976d2',
            '&:hover': {
              backgroundColor: '#1565c0'
            }
          }}
        >
          Descargar PDF
        </Button>
      </Box>
      
      <Typography variant="body1" color="textSecondary" paragraph>
        Bienvenido al sistema de gestión de horarios del SENA. Aquí puedes administrar fichas, 
        instructores, ambientes y crear horarios de manera eficiente.
      </Typography>

      <Grid container spacing={3} sx={{ mb: 4 }}>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Fichas"
            value={stats.totalFichas}
            icon={<SchoolIcon sx={{ fontSize: 40 }} />}
            color="primary.main"
            onClick={() => navigate('/fichas')}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Instructores"
            value={stats.totalInstructores}
            icon={<PersonIcon sx={{ fontSize: 40 }} />}
            color="secondary.main"
            onClick={() => navigate('/instructores')}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Ambientes"
            value={stats.totalAmbientes}
            icon={<RoomIcon sx={{ fontSize: 40 }} />}
            color="success.main"
            onClick={() => navigate('/ambientes')}
          />
        </Grid>
        <Grid item xs={12} sm={6} md={3}>
          <StatCard
            title="Horarios"
            value={stats.totalHorarios}
            icon={<ScheduleIcon sx={{ fontSize: 40 }} />}
            color="warning.main"
            onClick={() => navigate('/horarios')}
          />
        </Grid>
      </Grid>

      <Grid container spacing={3}>
        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Acciones Rápidas
              </Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                <Button
                  variant="contained"
                  startIcon={<SchoolIcon />}
                  onClick={() => navigate('/fichas')}
                  fullWidth
                >
                  Gestionar Fichas
                </Button>
                <Button
                  variant="contained"
                  startIcon={<PersonIcon />}
                  onClick={() => navigate('/instructores')}
                  fullWidth
                >
                  Gestionar Instructores
                </Button>
                <Button
                  variant="contained"
                  startIcon={<RoomIcon />}
                  onClick={() => navigate('/ambientes')}
                  fullWidth
                >
                  Gestionar Ambientes
                </Button>
                <Button
                  variant="contained"
                  startIcon={<ScheduleIcon />}
                  onClick={() => navigate('/horarios')}
                  fullWidth
                >
                  Gestionar Horarios
                </Button>
              </Box>
            </CardContent>
          </Card>
        </Grid>

        <Grid item xs={12} md={6}>
          <Card>
            <CardContent>
              <Typography variant="h6" gutterBottom>
                Estado del Sistema
              </Typography>
              <Box display="flex" flexDirection="column" gap={2}>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography>Fichas Activas:</Typography>
                  <Chip label={stats.fichasActivas} color="primary" />
                </Box>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography>Instructores Activos:</Typography>
                  <Chip label={stats.instructoresActivos} color="secondary" />
                </Box>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography>Ambientes Activos:</Typography>
                  <Chip label={stats.ambientesActivos} color="success" />
                </Box>
                <Box display="flex" justifyContent="space-between" alignItems="center">
                  <Typography>Total Horarios:</Typography>
                  <Chip label={stats.totalHorarios} color="warning" />
                </Box>
              </Box>
            </CardContent>
          </Card>
        </Grid>
      </Grid>
    </Box>
  );
};

export default Dashboard;
