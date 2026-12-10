export interface UserDto {
  id: number;
  email: string;
  roles: string; // e.g. "ROLE_USER" or "ROLE_USER,ROLE_ADMIN"
}

export interface UserCreateDto {
  email: string;
  password?: string;
  roles?: string;
}

export interface CustomerDto {
  id?: number;
  firstName: string;
  lastName: string;
  email: string;
  phone?: string;
  address?: string;
}

export type InvoiceStatus = 'PENDING' | 'PAID' | 'OVERDUE' | 'CANCELLED';

export interface InvoiceItemDto {
  id?: number;
  description: string;
  quantity: number;
  unitPrice: number;
  subtotal?: number;
}

export interface InvoiceDto {
  id?: number;
  customerId: number;
  customerName?: string;
  invoiceNumber: string;
  description?: string;
  total?: number;
  status?: InvoiceStatus;
  issueDate?: string;
  dueDate?: string;
  items?: InvoiceItemDto[];
}

export interface LoginRequest {
  email: string;
  password?: string;
}

export interface ApiErrorResponse {
  message?: string;
  errors?: Record<string, string>;
}
