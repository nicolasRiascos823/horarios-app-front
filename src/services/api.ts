import axios from 'axios';

const API_BASE_URL = process.env.REACT_APP_API_URL || 'http://localhost:3001/api';

const api = axios.create({
  baseURL: API_BASE_URL,
  headers: {
    'Content-Type': 'application/json',
  },
});

// Interceptor para manejar errores
api.interceptors.response.use(
  (response) => response,
  (error) => {
    console.error('API Error:', error);
    return Promise.reject(error);
  }
);

// Tipos de datos
export interface Ficha {
  id: number;
  codigo: string;
  nombre: string;
  programa: string;
  jornada: 'Diurna' | 'Nocturna' | 'Mixta';
  createdAt: string;
  updatedAt: string;
  horarios?: Horario[];
}

export interface Instructor {
  id: number;
  documento: string;
  nombre: string;
  apellido: string;
  email: string;
  telefono?: string;
  especialidad: string;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  horarios?: Horario[];
}

export interface Ambiente {
  id: number;
  codigo: string;
  nombre: string;
  tipo: string;
  capacidad: number;
  activo: boolean;
  createdAt: string;
  updatedAt: string;
  horarios?: Horario[];
}

export interface Horario {
  id: number;
  fichaId: number;
  instructorId: number;
  ambienteId: number;
  diaSemana: number;
  horaInicio: number;
  horaFin: number;
  duracion: number;
  createdAt: string;
  updatedAt: string;
  ficha?: Ficha;
  instructor?: Instructor;
  ambiente?: Ambiente;
}

export interface ApiResponse<T> {
  success: boolean;
  data: T;
  count?: number;
  message?: string;
  error?: string;
  errors?: any[];
  conflictos?: any[];
}

// Servicios para Fichas
export const fichasService = {
  getAll: () => api.get<ApiResponse<Ficha[]>>('/fichas'),
  getById: (id: number) => api.get<ApiResponse<Ficha>>(`/fichas/${id}`),
  create: (data: Omit<Ficha, 'id' | 'createdAt' | 'updatedAt'>) => 
    api.post<ApiResponse<Ficha>>('/fichas', data),
  update: (id: number, data: Partial<Ficha>) => 
    api.put<ApiResponse<Ficha>>(`/fichas/${id}`, data),
  delete: (id: number) => api.delete<ApiResponse<void>>(`/fichas/${id}`),
};

// Servicios para Instructores
export const instructoresService = {
  getAll: () => api.get<ApiResponse<Instructor[]>>('/instructores'),
  getById: (id: number) => api.get<ApiResponse<Instructor>>(`/instructores/${id}`),
  create: (data: Omit<Instructor, 'id' | 'createdAt' | 'updatedAt'>) => 
    api.post<ApiResponse<Instructor>>('/instructores', data),
  update: (id: number, data: Partial<Instructor>) => 
    api.put<ApiResponse<Instructor>>(`/instructores/${id}`, data),
  delete: (id: number) => api.delete<ApiResponse<void>>(`/instructores/${id}`),
};

// Servicios para Ambientes
export const ambientesService = {
  getAll: () => api.get<ApiResponse<Ambiente[]>>('/ambientes'),
  getById: (id: number) => api.get<ApiResponse<Ambiente>>(`/ambientes/${id}`),
  create: (data: Omit<Ambiente, 'id' | 'createdAt' | 'updatedAt'>) => 
    api.post<ApiResponse<Ambiente>>('/ambientes', data),
  update: (id: number, data: Partial<Ambiente>) => 
    api.put<ApiResponse<Ambiente>>(`/ambientes/${id}`, data),
  delete: (id: number) => api.delete<ApiResponse<void>>(`/ambientes/${id}`),
};

// Servicios para Horarios
export const horariosService = {
  getAll: (params?: { fichaId?: number; instructorId?: number; ambienteId?: number; diaSemana?: number }) => 
    api.get<ApiResponse<Horario[]>>('/horarios', { params }),
  getById: (id: number) => api.get<ApiResponse<Horario>>(`/horarios/${id}`),
  create: (data: Omit<Horario, 'id' | 'createdAt' | 'updatedAt'>) => 
    api.post<ApiResponse<Horario>>('/horarios', data),
  update: (id: number, data: Partial<Horario>) => 
    api.put<ApiResponse<Horario>>(`/horarios/${id}`, data),
  delete: (id: number) => api.delete<ApiResponse<void>>(`/horarios/${id}`),
  getMatriz: (fichaId: number) => 
    api.get<ApiResponse<{ matriz: any[][]; horarios: Horario[] }>>(`/horarios/matriz/${fichaId}`),
};

// Servicios para PDF
export const pdfService = {
  downloadHorariosPdf: () => 
    api.get('/pdf/horarios', { 
      responseType: 'blob',
      headers: {
        'Accept': 'application/pdf'
      }
    }),
};

export default api;
