import axios from 'axios';
import type { Inquilino, Comprobante } from '../types';

const api = axios.create({ baseURL: 'http://localhost:3001/api' });

// Inquilinos
export const getInquilinos = () => api.get<Inquilino[]>('/inquilinos').then(r => r.data);
export const getInquilino = (id: number) => api.get<Inquilino>(`/inquilinos/${id}`).then(r => r.data);
export const createInquilino = (data: Omit<Inquilino, 'id' | 'created_at'>) => api.post('/inquilinos', data).then(r => r.data);
export const updateInquilino = (id: number, data: Omit<Inquilino, 'id' | 'created_at'>) => api.put(`/inquilinos/${id}`, data).then(r => r.data);
export const deleteInquilino = (id: number) => api.delete(`/inquilinos/${id}`).then(r => r.data);

// Comprobantes
export const getComprobantes = () => api.get<Comprobante[]>('/comprobantes').then(r => r.data);
export const getComprobantesByInquilino = (id: number) => api.get<Comprobante[]>(`/comprobantes/inquilino/${id}`).then(r => r.data);
export const createComprobante = (data: Omit<Comprobante, 'id' | 'correo_enviado' | 'created_at'>) => api.post('/comprobantes', data).then(r => r.data);
export const enviarComprobante = (id: number) => api.post(`/comprobantes/${id}/enviar`).then(r => r.data);
export const deleteComprobante = (id: number) => api.delete(`/comprobantes/${id}`).then(r => r.data);
