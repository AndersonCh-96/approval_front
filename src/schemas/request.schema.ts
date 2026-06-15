import { z } from 'zod';

export const createVacationSchema = z.object({
  startDate: z.string().min(1, 'Fecha de inicio requerida'),
  endDate: z.string().min(1, 'Fecha de fin requerida'),
  comments: z.string().optional(),
}).refine((data) => {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return diffDays >= 0;
}, {
  message: 'La fecha de fin debe ser mayor o igual a la fecha de inicio',
  path: ['endDate'],
}).refine((data) => {
  const start = new Date(data.startDate);
  const end = new Date(data.endDate);
  const diffDays = Math.ceil((end.getTime() - start.getTime()) / (1000 * 60 * 60 * 24)) + 1;
  return diffDays <= 7;
}, {
  message: 'Máximo 7 días de vacaciones permitidos',
  path: ['endDate'],
});

export type VacationFormData = z.infer<typeof createVacationSchema>;

export const createMoneyAdvanceSchema = z.object({
  amount: z.number().min(1, 'Monto mínimo $1').max(800, 'Monto máximo $800'),
  reason: z.string().min(1, 'Motivo requerido').max(500, 'Máximo 500 caracteres'),
  comments: z.string().optional(),
});

export type MoneyAdvanceFormData = z.infer<typeof createMoneyAdvanceSchema>;

export const approveSchema = z.object({
  comments: z.string().optional(),
});

export const rejectSchema = z.object({
  comments: z.string().min(1, 'Motivo de rechazo requerido'),
});

export type ApproveFormData = z.infer<typeof approveSchema>;
export type RejectFormData = z.infer<typeof rejectSchema>;