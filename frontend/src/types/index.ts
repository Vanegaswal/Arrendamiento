export interface Inquilino {
  id: number;
  nombre: string;
  apellido: string;
  email: string;
  telefono: string;
  propiedad: string;
  monto_mensual: number;
  fecha_ingreso: string;
  created_at?: string;
}

export interface Comprobante {
  id: number;
  inquilino_id: number;
  monto: number;
  fecha_pago: string;
  periodo: string;
  metodo_pago: 'Efectivo' | 'Transferencia';
  referencia?: string;
  notas?: string;
  correo_enviado: boolean;
  created_at?: string;
  nombre?: string;
  apellido?: string;
  propiedad?: string;
  email?: string;
}

export type MetodoPago = 'Efectivo' | 'Transferencia';
