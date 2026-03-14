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
import { fichasService, Ficha } from '../services/api';
import { BackButton } from '../components/BackButton';

type FichaFormData = {
  codigo: string;
  nombre: string;
  programa: string;
  jornada: 'Diurna' | 'Nocturna' | 'Mixta';
};

const schema = yup.object({
  codigo: yup.string().required('El código es requerido'),
  nombre: yup.string().required('El nombre es requerido'),
  programa: yup.string().required('El programa es requerido'),
  jornada: yup.string().oneOf(['Diurna', 'Nocturna', 'Mixta'] as const).required('La jornada es requerida')
});

const FichasPage: React.FC = () => {
  const [fichas, setFichas] = useState<Ficha[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingFicha, setEditingFicha] = useState<Ficha | null>(null);

  const { control, handleSubmit, reset, formState: { errors } } = useForm<FichaFormData>({
    resolver: yupResolver(schema),
    defaultValues: {
      codigo: '',
      nombre: '',
      programa: '',
      jornada: 'Diurna'
    }
  });

  useEffect(() => {
    loadFichas();
  }, []);

  const loadFichas = async () => {
    try {
      setLoading(true);
      setError(null);
      const response = await fichasService.getAll();
      setFichas(response.data.data);
    } catch (err) {
      console.error('Error al cargar fichas:', err);
      setError('Error al cargar las fichas');
      toast.error('Error al cargar las fichas');
    } finally {
      setLoading(false);
    }
  };

  const handleOpenDialog = (ficha?: Ficha) => {
    if (ficha) {
      setEditingFicha(ficha);
      reset({
        codigo: ficha.codigo,
        nombre: ficha.nombre,
        programa: ficha.programa,
        jornada: ficha.jornada
      });
    } else {
      setEditingFicha(null);
      reset({
        codigo: '',
        nombre: '',
        programa: '',
        jornada: 'Diurna'
      });
    }
    setDialogOpen(true);
  };

  const handleCloseDialog = () => {
    setDialogOpen(false);
    setEditingFicha(null);
    reset();
  };

  const onSubmit = async (data: FichaFormData) => {
    try {
      if (editingFicha) {
        await fichasService.update(editingFicha.id, data);
        toast.success('Ficha actualizada exitosamente');
      } else {
        await fichasService.create(data);
        toast.success('Ficha creada exitosamente');
      }
      handleCloseDialog();
      loadFichas();
    } catch (err: any) {
      console.error('Error al guardar ficha:', err);
      const errorMessage = err.response?.data?.error || 'Error al guardar la ficha';
      toast.error(errorMessage);
    }
  };

  const handleDelete = async (id: number) => {
    if (window.confirm('¿Estás seguro de que quieres eliminar esta ficha?')) {
      try {
        await fichasService.delete(id);
        toast.success('Ficha eliminada exitosamente');
        loadFichas();
      } catch (err: any) {
        console.error('Error al eliminar ficha:', err);
        const errorMessage = err.response?.data?.error || 'Error al eliminar la ficha';
        toast.error(errorMessage);
      }
    }
  };

  const columns: GridColDef[] = [
    { field: 'id', headerName: 'ID', width: 70 },
    { field: 'codigo', headerName: 'Código', width: 120 },
    { field: 'nombre', headerName: 'Nombre', width: 200 },
    { field: 'programa', headerName: 'Programa', width: 200 },
    { 
      field: 'jornada', 
      headerName: 'Jornada', 
      width: 120,
      renderCell: (params) => (
        <Box
          sx={{
            backgroundColor: params.value === 'Diurna' ? '#e3f2fd' : 
                           params.value === 'Nocturna' ? '#f3e5f5' : '#e8f5e8',
            color: params.value === 'Diurna' ? '#1976d2' : 
                   params.value === 'Nocturna' ? '#7b1fa2' : '#388e3c',
            padding: '4px 8px',
            borderRadius: '4px',
            fontSize: '0.75rem',
            fontWeight: 'bold'
          }}
        >
          {params.value}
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
        <Typography variant="h4">Gestión de Fichas</Typography>
        <Box>
          <Button
            variant="outlined"
            startIcon={<RefreshIcon />}
            onClick={loadFichas}
            sx={{ mr: 1 }}
          >
            Actualizar
          </Button>
          <Button
            variant="contained"
            startIcon={<AddIcon />}
            onClick={() => handleOpenDialog()}
          >
            Nueva Ficha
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
          rows={fichas}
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
          {editingFicha ? 'Editar Ficha' : 'Nueva Ficha'}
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
              name="programa"
              control={control}
              render={({ field }) => (
                <TextField
                  {...field}
                  label="Programa"
                  fullWidth
                  margin="normal"
                  error={!!errors.programa}
                  helperText={errors.programa?.message}
                />
              )}
            />
            <Controller
              name="jornada"
              control={control}
              render={({ field }) => (
                <FormControl fullWidth margin="normal">
                  <InputLabel>Jornada</InputLabel>
                  <Select {...field} label="Jornada">
                    <MenuItem value="Diurna">Diurna</MenuItem>
                    <MenuItem value="Nocturna">Nocturna</MenuItem>
                    <MenuItem value="Mixta">Mixta</MenuItem>
                  </Select>
                </FormControl>
              )}
            />
          </DialogContent>
          <DialogActions>
            <Button onClick={handleCloseDialog}>Cancelar</Button>
            <Button type="submit" variant="contained">
              {editingFicha ? 'Actualizar' : 'Crear'}
            </Button>
          </DialogActions>
        </form>
      </Dialog>
    </Box>
  );
};

export default FichasPage;
