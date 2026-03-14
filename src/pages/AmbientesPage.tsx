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
import { ambientesService, Ambiente } from '../services/api';
import { BackButton } from '../components/BackButton';

const schema = yup.object({
  codigo: yup.string().required('El código es requerido'),
  nombre: yup.string().required('El nombre es requerido'),
  tipo: yup.string().required('El tipo es requerido'),
  capacidad: yup.number().positive('La capacidad debe ser positiva').required('La capacidad es requerida'),
  activo: yup.boolean()
});

const AmbientesPage: React.FC = () => {
  const [ambientes, setAmbientes] = useState<Ambiente[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingAmbiente, setEditingAmbiente] = useState<Ambiente | null>(null);

  const { control, handleSubmit, reset, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      codigo: '',
      nombre: '',
      tipo: '',
      capacidad: 1,
      activo: true
    }
  });

  useEffect(() => {
    loadAmbientes();
  }, []);

  const loadAmbientes = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await ambientesService.getAll();
      setAmbientes(response.data.data);
    } catch (err) {
      console.error('Error al cargar ambientes:', err);
      setError('Error al cargar los ambientes');
      toast.error('Error al cargar los ambientes');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (ambiente?: Ambiente) => {
    if (ambiente) {
      setEditingAmbiente(ambiente);
      reset({
        codigo: ambiente.codigo,
        nombre: ambiente.nombre,
        tipo: ambiente.tipo,
        capacidad: ambiente.capacidad,
        activo: ambiente.activo
      });
    } else {
      setEditingAmbiente(null);
      reset({
        codigo: '',
        nombre: '',
        tipo: '',
        capacidad: 1,
        activo: true
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingAmbiente(null);
    reset();
  };

  const onSubmit = async (data: any) => {
    try {
      if (editingAmbiente) {
        await ambientesService.update(editingAmbiente.id, data);
        toast.success('Ambiente actualizado exitosamente');
      } else {
        await ambientesService.create(data);
        toast.success('Ambiente creado exitosamente');
      }
      handleCloseDialog();
      loadAmbientes();
    } catch (err: any) {
      console.error('Error al guardar ambiente:', err);
      const errorMessage = err.response?.data?.error || 'Error al guardar el ambiente';
      toast.error(errorMessage);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar este ambiente?')) {
      try {
        await ambientesService.delete(id);
        toast.success('Ambiente eliminado exitosamente');
        loadAmbientes();
      } catch (err: any) {
        console.error('Error al eliminar ambiente:', err);
        const errorMessage = err.response?.data?.error || 'Error al eliminar el ambiente';
        toast.error(errorMessage);
      }
    }
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'codigo', headerName: 'Código', width: 120 },
    { field: 'nombre', headerName: 'Nombre', width: 200 },
    { field: 'tipo', headerName: 'Tipo', width: 150 },
    { field: 'capacidad', headerName: 'Capacidad', width: 100 },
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
        <Typography variant="h4">Gestión de Ambientes</Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadAmbientes}
            sx={{ mr: 1 }}
          >
            Actualizar
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            Nuevo Ambiente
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
          rows={ambientes}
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
          {editingAmbiente ? 'Editar Ambiente' : 'Nuevo Ambiente'}
        </DialogTitle>
        <form onSubmit={handleSubmit(onSubmit)}>
          <DialogContent>
            <Controller
              name="codigo"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Código"
                  fullWidth
                  margin="normal"
                  error={!!errors.codigo}
                  helperText={errors.codigo?.message}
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
              name="tipo"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Tipo"
                  fullWidth
                  margin="normal"
                  error={!!errors.tipo}
                  helperText={errors.tipo?.message}
                />
              )}
            />
            <Controller
              name="capacidad"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Capacidad"
                  type="number"
                  fullWidth
                  margin="normal"
                  error={!!errors.capacidad}
                  helperText={errors.capacidad?.message}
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
              {editingAmbiente ? 'Actualizar' : 'Crear'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default AmbientesPage;
