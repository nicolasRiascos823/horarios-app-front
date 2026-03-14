import React, { useState, useEffect } from 'react';
import {
  Box,
  Typography,
  Button,
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Alert,
  CircularProgress,
  Table,
  TableBody,
  TableCell,
  TableContainer,
  TableHead,
  TableRow,
  Paper,
  IconButton,
  Grid
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon,
  Schedule as ScheduleIcon
} from '@mui/icons-material';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { horariosService, fichasService, instructoresService, ambientesService, Ficha, Instructor, Ambiente, Horario } from '../services/api';
import { BackButton } from '../components/BackButton';

const schema = yup.object({
  fichaId: yup.number().required('La ficha es requerida'),
  instructorId: yup.number().required('El instructor es requerido'),
  ambienteId: yup.number().required('El ambiente es requerido'),
  diaSemana: yup.number().min(1).max(6).required('El día de la semana es requerido'),
  horaInicio: yup.number().min(6).max(21).required('La hora de inicio es requerida'),
  horaFin: yup.number().min(7).max(22).required('La hora de fin es requerida'),
  duracion: yup.number().min(1).max(8).required('La duración es requerida')
});

const DIAS_SEMANA = [
  'Lunes', 'Martes', 'Miércoles', 'Jueves', 'Viernes', 'Sábado'
];

const HORAS = Array.from({ length: 17 }, (_, i) => i + 6); // 6 a 22

const HorariosPage: React.FC = () => {
  const [horarios, setHorarios] = useState<Horario[]>([]);
  const [fichas, setFichas] = useState<Ficha[]>([]);
  const [instructores, setInstructores] = useState<Instructor[]>([]);
  const [ambientes, setAmbientes] = useState<Ambiente[]>([]);
  const [matriz, setMatriz] = useState<any[][]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingHorario, setEditingHorario] = useState<Horario | null>(null);
  const [selectedFicha, setSelectedFicha] = useState<number | null>(null);

  const { control, handleSubmit, reset, watch } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      fichaId: 0,
      instructorId: 0,
      ambienteId: 0,
      diaSemana: 1,
      horaInicio: 6,
      horaFin: 7,
      duracion: 1
    }
  });

  const watchedHoraInicio = watch('horaInicio');
  const watchedHoraFin = watch('horaFin');

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    if (watchedHoraInicio && watchedHoraFin) {
      const duracion = watchedHoraFin - watchedHoraInicio;
      if (duracion > 0) {
        reset({ ...watch(), duracion });
      }
    }
  }, [watchedHoraInicio, watchedHoraFin, reset, watch]);

  const loadData = async () => {
    try {
      setLoading(true);
      setError(null);
      
      const [fichasRes, instructoresRes, ambientesRes] = await Promise.all([
        fichasService.getAll(),
        instructoresService.getAll(),
        ambientesService.getAll()
      ]);

      setFichas(fichasRes.data.data);
      setInstructores(instructoresRes.data.data.filter(i => i.activo));
      setAmbientes(ambientesRes.data.data.filter(a => a.activo));
    } catch (err) {
      console.error('Error al cargar datos:', err);
      setError('Error al cargar los datos');
      toast.error('Error al cargar los datos');
    } finally {
      setLoading(false);
    }
  };

  const loadHorarios = async (fichaId: number) => {
    try {
      const response = await horariosService.getMatriz(fichaId);
      setHorarios(response.data.data.horarios);
      setMatriz(response.data.data.matriz);
    } catch (err) {
      console.error('Error al cargar horarios:', err);
      toast.error('Error al cargar los horarios');
    }
  };

  const handleFichaChange = (fichaId: number) => {
    setSelectedFicha(fichaId);
    if (fichaId) {
      loadHorarios(fichaId);
    } else {
      setHorarios([]);
      setMatriz([]);
    }
  };

  const handleOpenDialog = (horario?: Horario) => {
    if (horario) {
      setEditingHorario(horario);
      reset({
        fichaId: horario.fichaId,
        instructorId: horario.instructorId,
        ambienteId: horario.ambienteId,
        diaSemana: horario.diaSemana,
        horaInicio: horario.horaInicio,
        horaFin: horario.horaFin,
        duracion: horario.duracion
      });
    } else {
      setEditingHorario(null);
      reset({
        fichaId: selectedFicha || 0,
        instructorId: 0,
        ambienteId: 0,
        diaSemana: 1,
        horaInicio: 6,
        horaFin: 7,
        duracion: 1
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingHorario(null);
    reset();
  };

  const onSubmit = async (data: any) => {
    try {
      if (editingHorario) {
        await horariosService.update(editingHorario.id, data);
        toast.success('Horario actualizado exitosamente');
      } else {
        await horariosService.create(data);
        toast.success('Horario creado exitosamente');
      }
      handleCloseDialog();
      if (selectedFicha) {
        loadHorarios(selectedFicha);
      }
    } catch (err: any) {
      console.error('Error al guardar horario:', err);
      const errorMessage = err.response?.data?.error || 'Error al guardar el horario';
      const conflictos = err.response?.data?.conflictos;
      
      if (conflictos && conflictos.length > 0) {
        conflictos.forEach((conflicto: any) => {
          toast.error(conflicto.mensaje);
        });
      } else {
        toast.error(errorMessage);
      }
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este horario?')) {
      try {
        await horariosService.delete(id);
        toast.success('Horario eliminado exitosamente');
        if (selectedFicha) {
          loadHorarios(selectedFicha);
        }
      } catch (err: any) {
        console.error('Error al eliminar horario:', err);
        const errorMessage = err.response?.data?.error || 'Error al eliminar el horario';
        toast.error(errorMessage);
      }
    }
  };

  const getHorarioInfo = (dia: number, hora: number) => {
    return matriz[dia]?.[hora] || null;
  };

  const getHorarioSpan = (diaIndex: number, horaIndex: number) => {
    const horarioInfo = getHorarioInfo(diaIndex, horaIndex);
    if (!horarioInfo?.esInicio) return 1;
    return horarioInfo.duracion || 1;
  };

  const isHorarioContinuation = (diaIndex: number, horaIndex: number) => {
    const horarioInfo = getHorarioInfo(diaIndex, horaIndex);
    return horarioInfo && !horarioInfo.esInicio;
  };

  if (loading) {
    return (
      <Box display="flex" justifyContent="center" alignItems="center" minHeight="400px">
        <CircularProgress />
      </Box>
    );
  }

  return (
    <Box>
      <BackButton />
      <Box display="flex" justifyContent="space-between" alignItems="center" mb={3}>
        <Typography variant="h4">Gestión de Horarios</Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={() => selectedFicha && loadHorarios(selectedFicha)}
            sx={{ mr: 1 }}
            disabled={!selectedFicha}
          >
            Actualizar
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
            disabled={!selectedFicha}
          >
            Nuevo Horario
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Grid container spacing={3} sx={{ mb: 3 }}>
        <Grid item xs={12} md={6}>
          <FormControl fullWidth>
            <InputLabel>Seleccionar Ficha</InputLabel>
            <Select
              value={selectedFicha || ''}
              onChange={(e) => handleFichaChange(Number(e.target.value))}
              label="Seleccionar Ficha"
            >
              {fichas.map((ficha) => (
                <MenuItem key={ficha.id} value={ficha.id}>
                  {ficha.codigo} - {ficha.nombre}
                </MenuItem>
              ))}
            </Select>
          </FormControl>
        </Grid>
      </Grid>

      {selectedFicha && (
        <Box>
          <Typography variant="h6" gutterBottom>
            Matriz de Horarios - {fichas.find(f => f.id === selectedFicha)?.nombre}
          </Typography>
          
          <TableContainer component={Paper} sx={{ mb: 3, maxHeight: 600, overflow: 'auto' }}>
            <Table size="small" stickyHeader>
              <TableHead>
                <TableRow>
                  <TableCell sx={{ minWidth: 60, position: 'sticky', left: 0, backgroundColor: 'white', zIndex: 1 }}>
                    Hora
                  </TableCell>
                  {DIAS_SEMANA.map((dia, index) => (
                    <TableCell key={`header-${dia}`} align="center" sx={{ minWidth: 120 }}>
                      {dia.substring(0, 3)}
                    </TableCell>
                  ))}
                </TableRow>
              </TableHead>
              <TableBody>
                {HORAS.map((hora) => (
                  <TableRow key={hora} sx={{ height: 40 }}>
                    <TableCell 
                      component="th" 
                      scope="row" 
                      sx={{ 
                        position: 'sticky', 
                        left: 0, 
                        backgroundColor: 'white', 
                        zIndex: 1,
                        fontSize: '0.75rem',
                        fontWeight: 'bold'
                      }}
                    >
                      {hora}:00
                    </TableCell>
                    {DIAS_SEMANA.map((dia, diaIndex) => {
                      const horarioInfo = getHorarioInfo(diaIndex, hora - 6);
                      const isContinuation = isHorarioContinuation(diaIndex, hora - 6);
                      const rowSpan = getHorarioSpan(diaIndex, hora - 6);
                      
                      // Si es una continuación de un horario, no renderizar la celda
                      if (isContinuation) {
                        return null;
                      }
                      
                      const renderHorarioCell = () => {
                        if (horarioInfo?.esInicio) {
                          return (
                            <Box
                              sx={{
                                backgroundColor: '#e3f2fd',
                                border: '1px solid #1976d2',
                                borderRadius: '3px',
                                padding: '2px 4px',
                                position: 'relative',
                                minHeight: 32 * rowSpan,
                                display: 'flex',
                                flexDirection: 'column',
                                justifyContent: 'center',
                                alignItems: 'center'
                              }}
                            >
                              <Typography variant="caption" sx={{ fontSize: '0.65rem', lineHeight: 1, fontWeight: 'bold' }}>
                                {horarioInfo.instructor.nombre.split(' ')[0]} {horarioInfo.instructor.apellido.split(' ')[0]}
                              </Typography>
                              <Typography variant="caption" sx={{ fontSize: '0.6rem', lineHeight: 1, color: '#666' }}>
                                {horarioInfo.ambiente.codigo}
                              </Typography>
                              <Typography variant="caption" sx={{ fontSize: '0.6rem', lineHeight: 1, color: '#1976d2' }}>
                                {horarioInfo.duracion}h
                              </Typography>
                              <Box sx={{ position: 'absolute', top: 1, right: 1, display: 'flex', gap: 0.5 }}>
                                <IconButton
                                  size="small"
                                  sx={{ width: 16, height: 16, minWidth: 16 }}
                                  onClick={() => handleOpenDialog(horarios.find(h => h.id === horarioInfo.id))}
                                >
                                  <EditIcon sx={{ fontSize: 10 }} />
                                </IconButton>
                                <IconButton
                                  size="small"
                                  sx={{ width: 16, height: 16, minWidth: 16 }}
                                  onClick={() => handleDelete(horarioInfo.id)}
                                >
                                  <DeleteIcon sx={{ fontSize: 10 }} />
                                </IconButton>
                              </Box>
                            </Box>
                          );
                        }
                        
                        return (
                          <Box
                            sx={{
                              height: 32,
                              border: '1px dashed #ccc',
                              borderRadius: '3px',
                              display: 'flex',
                              alignItems: 'center',
                              justifyContent: 'center',
                              cursor: 'pointer',
                              '&:hover': {
                                backgroundColor: '#f5f5f5',
                                borderColor: '#1976d2'
                              }
                            }}
                            onClick={() => {
                              reset({
                                fichaId: selectedFicha,
                                instructorId: 0,
                                ambienteId: 0,
                                diaSemana: diaIndex + 1,
                                horaInicio: hora,
                                horaFin: hora + 1,
                                duracion: 1
                              });
                              setDialogOpen(true);
                            }}
                          >
                            <ScheduleIcon sx={{ fontSize: 14 }} color="action" />
                          </Box>
                        );
                      };
                      
                      return (
                        <TableCell 
                          key={`${dia}-${hora}`} 
                          align="center" 
                          sx={{ padding: '4px' }}
                          rowSpan={rowSpan > 1 ? rowSpan : undefined}
                        >
                          {renderHorarioCell()}
                        </TableCell>
                      );
                    })}
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          </TableContainer>
        </Box>
      )}

      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingHorario ? 'Editar Horario' : 'Nuevo Horario'}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Controller
              name="fichaId"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth margin="normal">
                  <InputLabel>Ficha</InputLabel>
                  <Select {...field} label="Ficha">
                    {fichas.map((ficha) => (
                      <MenuItem key={ficha.id} value={ficha.id}>
                        {ficha.codigo} - {ficha.nombre}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="instructorId"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth margin="normal">
                  <InputLabel>Instructor</InputLabel>
                  <Select {...field} label="Instructor">
                    {instructores.map((instructor) => (
                      <MenuItem key={instructor.id} value={instructor.id}>
                        {instructor.nombre} {instructor.apellido}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="ambienteId"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth margin="normal">
                  <InputLabel>Ambiente</InputLabel>
                  <Select {...field} label="Ambiente">
                    {ambientes.map((ambiente) => (
                      <MenuItem key={ambiente.id} value={ambiente.id}>
                        {ambiente.codigo} - {ambiente.nombre}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="diaSemana"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth margin="normal">
                  <InputLabel>Día de la Semana</InputLabel>
                  <Select {...field} label="Día de la Semana">
                    {DIAS_SEMANA.map((dia, index) => (
                      <MenuItem key={dia} value={index + 1}>
                        {dia}
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="horaInicio"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth margin="normal">
                  <InputLabel>Hora de Inicio</InputLabel>
                  <Select {...field} label="Hora de Inicio">
                    {HORAS.map((hora) => (
                      <MenuItem key={hora} value={hora}>
                        {hora}:00
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="horaFin"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth margin="normal">
                  <InputLabel>Hora de Fin</InputLabel>
                  <Select {...field} label="Hora de Fin">
                    {HORAS.filter(hora => hora > watchedHoraInicio).map((hora) => (
                      <MenuItem key={hora} value={hora}>
                        {hora}:00
                      </MenuItem>
                    ))}
                  </Select>
                </FormControl>
              )}
            />
            <Controller
              name="duracion"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Duración (horas)"
                  type="number"
                  fullWidth
                  margin="normal"
                  disabled
                  helperText="Se calcula automáticamente"
                />
              )}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancelar</Button>
            <Button type="submit" variant="contained">
              {editingHorario ? 'Actualizar' : 'Crear'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default HorariosPage;
