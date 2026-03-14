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
  Alert,
  CircularProgress,
  Switch,
  FormControlLabel
} from '@mui/material';
import {
  Add as AddIcon,
  Edit as EditIcon,
  Delete as DeleteIcon,
  Refresh as RefreshIcon
} from '@mui/icons-material';
import { DataGrid, GridColDef, GridActionsCellItem } from '@mui/x-data-grid';
import { useForm, Controller } from 'react-hook-form';
import { yupResolver } from '@hookform/resolvers/yup';
import * as yup from 'yup';
import toast from 'react-hot-toast';
import { instructoresService, Instructor } from '../services/api';
import { BackButton } from '../components/BackButton';

const schema = yup.object({
  documento: yup.string().required('El documento es requerido'),
  nombre: yup.string().required('El nombre es requerido'),
  apellido: yup.string().required('El apellido es requerido'),
  email: yup.string().email('Email inválido').required('El email es requerido'),
  telefono: yup.string(),
  especialidad: yup.string().required('La especialidad es requerida'),
  activo: yup.boolean()
});

const InstructoresPage: React.FC = () => {
  const [instructores, setInstructores] = useState<Instructor[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingInstructor, setEditingInstructor] = useState<Instructor | null>(null);

  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      documento: '',
      nombre: '',
      apellido: '',
      email: '',
      telefono: '',
      especialidad: '',
      activo: true
    }
  });

  useEffect(() => {
    loadInstructores();
  }, []);

  const loadInstructores = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await instructoresService.getAll();
      setInstructores(response.data.data);
    } catch (err) {
      console.error('Error al cargar instructores:', err);
      setError('Error al cargar los instructores');
      toast.error('Error al cargar los instructores');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (instructor?: Instructor) => {
    if (instructor) {
      setEditingInstructor(instructor);
      reset({
        documento: instructor.documento,
        nombre: instructor.nombre,
        apellido: instructor.apellido,
        email: instructor.email,
        telefono: instructor.telefono || '',
        especialidad: instructor.especialidad,
        activo: instructor.activo
      });
    } else {
      setEditingInstructor(null);
      reset({
        documento: '',
        nombre: '',
        apellido: '',
        email: '',
        telefono: '',
        especialidad: '',
        activo: true
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingInstructor(null);
    reset();
  };

  const onSubmit = async (data: any) => {
    try {
      if (editingInstructor) {
        await instructoresService.update(editingInstructor.id, data);
        toast.success('Instructor actualizado exitosamente');
      } else {
        await instructoresService.create(data);
        toast.success('Instructor creado exitosamente');
      }
      handleCloseDialog();
      loadInstructores();
    } catch (err: any) {
      console.error('Error al guardar instructor:', err);
      const errorMessage = err.response?.data?.error || 'Error al guardar el instructor';
      toast.error(errorMessage);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este instructor?')) {
      try {
        await instructoresService.delete(id);
        toast.success('Instructor eliminado exitosamente');
        loadInstructores();
      } catch (err: any) {
        console.error('Error al eliminar instructor:', err);
        const errorMessage = err.response?.data?.error || 'Error al eliminar el instructor';
        toast.error(errorMessage);
      }
    }
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'documento', headerName: 'Documento', width: 120 },
    { field: 'nombre', headerName: 'Nombre', width: 150 },
    { field: 'apellido', headerName: 'Apellido', width: 150 },
    { field: 'email', headerName: 'Email', width: 200 },
    { field: 'telefono', headerName: 'Teléfono', width: 120 },
    { field: 'especialidad', headerName: 'Especialidad', width: 150 },
    { 
      field: 'activo', 
      headerName: 'Activo', 
      width: 100,
      renderCell: (params) => (
        <Box
          sx={{
            backgroundColor: params.value ? '#e8f5e8' : '#ffebee',
            color: params.value ? '#2e7d32' : '#c62828',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '0.75rem',
            fontWeight: 'bold'
          }}
        >
          {params.value ? 'Activo' : 'Inactivo'}
        </Box>
      )
    },
    { 
      field: 'horarios', 
      headerName: 'Horarios', 
      width: 100,
      renderCell: (params) => params.value?.length || 0
    },
    {
      field: 'actions',
      type: 'actions',
      headerName: 'Acciones',
      width: 100,
      getActions: (params) => [
        <GridActionsCellItem
          icon={<EditIcon />}
          label="Editar"
          onClick={() => handleOpenDialog(params.row)}
        />,
        <GridActionsCellItem
          icon={<DeleteIcon />}
          label="Eliminar"
          onClick={() => handleDelete(params.row.id)}
        />
      ]
    }
  ];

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
        <Typography variant="h4">Gestión de Instructores</Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadInstructores}
            sx={{ mr: 1 }}
          >
            Actualizar
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            Nuevo Instructor
          </Button>
        </Box>
      </Box>

      {error && (
        <Alert severity="error" sx={{ mb: 2 }}>
          {error}
        </Alert>
      )}

      <Box sx={{ height: 400, width: '100%' }}>
        <DataGrid
          rows={instructores}
          columns={columns}
          pageSizeOptions={[5, 10, 25]}
          initialState={{
            pagination: { paginationModel: { pageSize: 10 } }
          }}
          disableRowSelectionOnClick
        />
      </Box>

      <Dialog open={dialogOpen} onClose={handleCloseDialog} maxWidth="sm" fullWidth>
        <DialogTitle>
          {editingInstructor ? 'Editar Instructor' : 'Nuevo Instructor'}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Controller
              name="documento"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Documento"
                  fullWidth
                  margin="normal"
                  error={!!errors.documento}
                  helperText={errors.documento?.message}
                />
              )}
            />
            <Controller
              name="nombre"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Nombre"
                  fullWidth
                  margin="normal"
                  error={!!errors.nombre}
                  helperText={errors.nombre?.message}
                />
              )}
            />
            <Controller
              name="apellido"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Apellido"
                  fullWidth
                  margin="normal"
                  error={!!errors.apellido}
                  helperText={errors.apellido?.message}
                />
              )}
            />
            <Controller
              name="email"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Email"
                  type="email"
                  fullWidth
                  margin="normal"
                  error={!!errors.email}
                  helperText={errors.email?.message}
                />
              )}
            />
            <Controller
              name="telefono"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Teléfono"
                  fullWidth
                  margin="normal"
                  error={!!errors.telefono}
                  helperText={errors.telefono?.message}
                />
              )}
            />
            <Controller
              name="especialidad"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Especialidad"
                  fullWidth
                  margin="normal"
                  error={!!errors.especialidad}
                  helperText={errors.especialidad?.message}
                />
              )}
            />
            <Controller
              name="activo"
              control={control}
              render={({ field }) => (
                <FormControlLabel
                  control={<Switch {...field} checked={field.value} />}
                  label="Activo"
                  sx={{ mt: 2 }}
                />
              )}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancelar</Button>
            <Button type="submit" variant="contained">
              {editingInstructor ? 'Actualizar' : 'Crear'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default InstructoresPage;
