# 4-React-App — Frontend de Gestión de Clientes, Facturación y Usuarios

Aplicación web Single Page Application (SPA) construida con **React 19**, **TypeScript** y **Vite 8**, diseñada para integrarse con la API REST del backend (`3-spring-api`) bajo `/api` utilizando autenticación con cookies `HttpOnly` JWT y control de acceso basado en roles.

## Stack Tecnológico

- **Core**: React 19.2.7 + TypeScript (~6.0)
- **Build Tool**: Vite 8 (con proxy `/api` hacia `http://localhost:8080`)
- **Enrutamiento**: React Router DOM v7
- **Estilos**: Tailwind CSS v4 (`@tailwindcss/vite`) con soporte para tema claro/oscuro
- **Estado Global**: Zustand v5 (`authStore` y `themeStore` persistido)
- **Validación**: Zod v4 (`src/utils/schemas.ts`)
- **Cliente HTTP**: Axios (`withCredentials: true`)
- **Iconos y Linter**: Lucide React y Oxlint

## Funcionalidades Principales

- **Autenticación y Sesión**: Inicio de sesión (`/login`), registro (`/register`) y verificación automática de sesión mediante cookies `HttpOnly`.
- **Dashboard (`/dashboard`)**: Vista general con resumen y accesos rápidos.
- **Gestión de Clientes (`/customers`)**: Listado, búsqueda, paginación y operaciones CRUD (creación, edición y eliminación para `ROLE_ADMIN`), además de acceso directo a las facturas de cada cliente.
- **Sistema de Facturación (`/invoices` y `/customers/:customerId/invoices`)**: Gestión de facturas con estados (`PENDING`, `PAID`, `OVERDUE`, `CANCELLED`), ítems dinámicos, cálculo de subtotales/totales y modal de detalle.
- **Administración de Usuarios (`/users`)**: Módulo restringido a `ROLE_ADMIN` para listar, crear, editar y eliminar usuarios y roles.

## Comandos

```bash
# Instalar dependencias
npm install

# Iniciar servidor de desarrollo (puerto 5173, proxy /api -> localhost:8080)
npm run dev

# Verificar tipos y compilar para producción
npm run build

# Ejecutar linter (oxlint)
npm run lint

# Previsualizar build de producción
npm run preview
```
