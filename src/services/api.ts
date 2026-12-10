import axios from 'axios';
import type { LoginRequest, UserCreateDto, UserDto, CustomerDto, InvoiceDto } from '../types';

const apiBaseUrl = (import.meta.env.VITE_API_BASE_URL ?? '').trim().replace(/\/+$/, '');

const api = axios.create({
  baseURL: apiBaseUrl, // Configured via VITE_API_BASE_URL in .env (falls back to dev proxy in vite.config.ts when empty)
  headers: {
    'Content-Type': 'application/json',
  },
  withCredentials: true, // Crucial for sending and receiving HttpOnly JWT cookies
});

// Authentication Services
export const authService = {
  login: async (credentials: LoginRequest): Promise<UserDto> => {
    const response = await api.post<UserDto>('/api/auth/login', credentials);
    return response.data;
  },
  logout: async (): Promise<void> => {
    await api.post('/api/auth/logout');
  },
  getMe: async (): Promise<UserDto> => {
    const response = await api.get<UserDto>('/api/auth/me');
    return response.data;
  },
};

// User Services
export const userService = {
  register: async (user: UserCreateDto): Promise<UserDto> => {
    const response = await api.post<UserDto>('/api/users', user);
    return response.data;
  },
  getAll: async (signal?: AbortSignal): Promise<UserDto[]> => {
    const response = await api.get<UserDto[]>('/api/users', { signal });
    return response.data;
  },
  update: async (id: number, user: UserCreateDto): Promise<UserDto> => {
    const response = await api.put<UserDto>(`/api/users/${id}`, user);
    return response.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/users/${id}`);
  },
};

// Customer Services
export const customerService = {
  getAll: async (signal?: AbortSignal): Promise<CustomerDto[]> => {
    const response = await api.get<CustomerDto[]>('/api/customers', { signal });
    return response.data;
  },
  create: async (customer: CustomerDto): Promise<CustomerDto> => {
    const response = await api.post<CustomerDto>('/api/customers', customer);
    return response.data;
  },
  update: async (id: number, customer: CustomerDto): Promise<CustomerDto> => {
    const response = await api.put<CustomerDto>(`/api/customers/${id}`, customer);
    return response.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/customers/${id}`);
  },
};

// Invoice Services
export const invoiceService = {
  getAll: async (signal?: AbortSignal): Promise<InvoiceDto[]> => {
    const response = await api.get<InvoiceDto[]>('/api/invoices', { signal });
    return response.data;
  },
  getById: async (id: number, signal?: AbortSignal): Promise<InvoiceDto> => {
    const response = await api.get<InvoiceDto>(`/api/invoices/${id}`, { signal });
    return response.data;
  },
  getByCustomerId: async (customerId: number, signal?: AbortSignal): Promise<InvoiceDto[]> => {
    const response = await api.get<InvoiceDto[]>(`/api/customers/${customerId}/invoices`, { signal });
    return response.data;
  },
  create: async (invoice: InvoiceDto): Promise<InvoiceDto> => {
    const response = await api.post<InvoiceDto>('/api/invoices', invoice);
    return response.data;
  },
  createForCustomer: async (customerId: number, invoice: InvoiceDto): Promise<InvoiceDto> => {
    const response = await api.post<InvoiceDto>(`/api/customers/${customerId}/invoices`, invoice);
    return response.data;
  },
  update: async (id: number, invoice: InvoiceDto): Promise<InvoiceDto> => {
    const response = await api.put<InvoiceDto>(`/api/invoices/${id}`, invoice);
    return response.data;
  },
  delete: async (id: number): Promise<void> => {
    await api.delete(`/api/invoices/${id}`);
  },
};

export default api;
