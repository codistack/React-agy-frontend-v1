import { z } from 'zod';

export const loginSchema = z.object({
  email: z.email('Formato de correo electrónico inválido'),
  password: z
    .string()
    .min(1, 'La contraseña es obligatoria'),
});

export const registerSchema = z.object({
  email: z.email('Formato de correo electrónico inválido'),
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres'),
  roles: z.string().optional(),
});

export const customerSchema = z.object({
  firstName: z
    .string()
    .min(2, 'El nombre debe tener entre 2 y 50 caracteres')
    .max(50, 'El nombre debe tener entre 2 y 50 caracteres'),
  lastName: z
    .string()
    .min(2, 'El apellido debe tener entre 2 y 50 caracteres')
    .max(50, 'El apellido debe tener entre 2 y 50 caracteres'),
  email: z.email('Formato de correo electrónico inválido'),
  phone: z.string().optional(),
  address: z.string().optional(),
});

export const userCreateSchema = z.object({
  email: z.email('Formato de correo electrónico inválido'),
  password: z
    .string()
    .min(6, 'La contraseña debe tener al menos 6 caracteres'),
  roles: z.string().optional(),
});

export const userUpdateSchema = z.object({
  email: z.email('Formato de correo electrónico inválido'),
  password: z
    .string()
    .optional()
    .refine((val) => !val || val.length >= 6, {
      message: 'La contraseña debe tener al menos 6 caracteres',
    }),
  roles: z.string().optional(),
});

export const invoiceItemSchema = z.object({
  description: z
    .string()
    .min(1, 'La descripción del ítem es obligatoria')
    .max(255, 'La descripción no puede superar los 255 caracteres'),
  quantity: z
    .number({ error: 'La cantidad debe ser un número válido' })
    .int('La cantidad debe ser un entero')
    .min(1, 'La cantidad mínima es 1'),
  unitPrice: z
    .number({ error: 'El precio unitario debe ser un número válido' })
    .min(0, 'El precio unitario no puede ser negativo'),
});

export const invoiceSchema = z.object({
  customerId: z
    .number({ error: 'Debe seleccionar un cliente' })
    .int()
    .positive('Debe seleccionar un cliente'),
  invoiceNumber: z
    .string()
    .min(1, 'El número de factura es obligatorio')
    .max(50, 'El número de factura no puede superar los 50 caracteres'),
  description: z
    .string()
    .max(255, 'La descripción no puede superar los 255 caracteres')
    .optional(),
  status: z.enum(['PENDING', 'PAID', 'OVERDUE', 'CANCELLED']),
  issueDate: z.string().optional(),
  dueDate: z.string().optional(),
  items: z
    .array(invoiceItemSchema)
    .min(1, 'Debe agregar al menos un ítem a la factura'),
});
