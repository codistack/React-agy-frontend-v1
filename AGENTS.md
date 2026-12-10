# AGENTS.md

Este archivo proporciona contexto, guías operativas, comandos clave, habilidades (skills) y reglas de estilo para que los agentes de IA (como Antigravity) y desarrolladores puedan comprender y modificar este proyecto de manera consistente y eficiente.

---

## 1. Descripción del Proyecto
Este proyecto es una aplicación frontend moderna para la **Gestión de Clientes, Facturación y Administración de Usuarios** construida como Single Page Application (SPA). Funciona de forma integrada con el backend en Spring Boot (`3-spring-api`) que provee una API REST segura bajo `/api`.

### Tech Stack Principal
* **Core:** React 19.2.7 (TypeScript ~6.0)
* **Build System:** Vite 8
* **Rutas:** React Router DOM v7
* **Estilos:** Tailwind CSS v4 (mediante `@tailwindcss/vite`)
* **Iconos:** Lucide React
* **Estado Global:** Zustand v5 (con middleware `persist` en `localStorage` para el tema)
* **Validación de Esquemas:** Zod v4 (`4.4.3`, para validación de formularios y esquemas en tiempo de ejecución en `src/utils/schemas.ts`)
* **Cliente API:** Axios (configurado con `withCredentials: true` para cookies HttpOnly de JWT)
* **Linter:** Oxlint (configurado en `.oxlintrc.json`)

---

## 2. Habilidades del Agente (Skills), Casos de Uso y Cuándo Activarlas
Este proyecto cuenta con habilidades locales instaladas en `.agents/skills/` (registradas en `skills-lock.json`) y habilidades integradas/globales de Antigravity:

### 1. **vercel-react-best-practices** *(skill del proyecto)*
* **Ruta de Referencia:** `.agents/skills/vercel-react-best-practices/SKILL.md`
* **Cuándo Gatillar:** Al escribir, revisar o refactorizar componentes React, implementar *data fetching*, o cuando la tarea involucre optimización de rendimiento, tiempos de carga o tamaño de bundle.
* **Casos de Uso:**
  * Creación de nuevos componentes o páginas React con patrones óptimos.
  * Auditoría de rendimiento y reducción de re-renderizados innecesarios (`rerender-`, `rendering-`).
  * Eliminación de *waterfalls* asíncronos (`async-`), optimización de *bundle* (`bundle-`) y *data fetching* en cliente (`client-`).

### 2. **vercel-composition-patterns** *(skill del proyecto)*
* **Ruta de Referencia:** `.agents/skills/vercel-composition-patterns/SKILL.md`
* **Cuándo Gatillar:** Al diseñar o refactorizar arquitecturas de componentes reutilizables, cuando exista proliferación de props booleanas, o al trabajar con *compound components*, *render props*, *context providers* y APIs de React 19.
* **Casos de Uso:**
  * Refactorizar componentes complejos con demasiadas props booleanas hacia composición limpia (`architecture-`).
  * Diseñar APIs flexibles para componentes compartidos (modales, tablas, filtros) y manejo de estado compartido (`state-`, `patterns-`).
  * Adoptar cambios y patrones propios de React 19 (`react19-`).

### 3. **web-design-guidelines** *(skill del proyecto)*
* **Ruta de Referencia:** `.agents/skills/web-design-guidelines/SKILL.md`
* **Cuándo Gatillar:** Cuando se solicite revisar la UI, verificar accesibilidad, auditar el diseño, revisar la experiencia de usuario (UX) o comprobar la interfaz frente a mejores prácticas web (*Web Interface Guidelines*).
* **Casos de Uso:**
  * Auditoría de páginas y componentes visuales contra las reglas locales de `references/command.md`.
  * Detección de problemas de accesibilidad, contraste, semántica HTML, formularios y estados interactivos en formato `file:line`.

### 4. **antigravity-guide** *(skill integrada de Antigravity)*
* **Cuándo Gatillar:** Al consultar o responder preguntas sobre el funcionamiento, configuración o personalización de Google Antigravity, `agy` CLI, Antigravity IDE, Antigravity 2.0 o su SDK de Python.
* **Casos de Uso:**
  * Dudas sobre configuración de `skills`, `rules`, `MCP`, *sidecars*, *keybindings* o *slash commands* de Antigravity.

### 5. **find-skills** *(skill global, si está disponible)*
* **Cuándo Gatillar:** Cuando el usuario pregunte cómo resolver una necesidad nueva o pida buscar e instalar una skill adicional para ampliar capacidades.
* **Casos de Uso:**
  * Descubrir e instalar nuevas habilidades compatibles desde el ecosistema de skills cuando el proyecto requiera una especialidad no cubierta.

---

## 3. Comandos del Ciclo de Vida
Ejecuta los siguientes comandos desde la raíz del proyecto (`4-react-app/`):

* **Instalar dependencias:**
  ```bash
  npm install
  ```
* **Iniciar servidor de desarrollo:**
  ```bash
  npm run dev
  ```
  *(Por defecto corre en el puerto `5173` y proxya `/api` hacia `http://localhost:8080` según `vite.config.ts`)*
* **Construir para producción (incluye verificación TypeScript):**
  ```bash
  npm run build
  ```
  *(Ejecuta `tsc -b && vite build`)*
* **Validar código (Linter):**
  ```bash
  npm run lint
  ```
  *(Ejecuta `oxlint` con la configuración de `.oxlintrc.json`)*
* **Previsualizar build de producción:**
  ```bash
  npm run preview
  ```

---

## 4. Estructura de Directorios Clave
El código fuente reside principalmente en `src/`:

* **`src/App.tsx`:** Configuración principal de rutas (`BrowserRouter`), carga diferida (`lazy` + `Suspense`), verificación inicial de sesión (`checkSession`) y rutas protegidas.
* **`src/types/index.ts`:** Definiciones de tipos e interfaces de TypeScript (`UserDto`, `UserCreateDto`, `CustomerDto`, `InvoiceStatus`, `InvoiceItemDto`, `InvoiceDto`, `LoginRequest`, `ApiErrorResponse`). **Siempre añade o actualiza nuevos tipos aquí**.
* **`src/utils/schemas.ts`:** Esquemas de validación con Zod (`loginSchema`, `registerSchema`, `customerSchema`, `userCreateSchema`, `userUpdateSchema`, `invoiceItemSchema`, `invoiceSchema`).
* **`src/utils/error.ts`:** Utilidades de extracción y normalización de errores de API.
* **`src/hooks/useFilteredPagination.ts`:** Hook reutilizable para filtrado y paginación en listados.
* **`src/services/api.ts`:** Cliente Axios unificado (`withCredentials: true`) y servicios de API agrupados (`authService`, `userService`, `customerService`, `invoiceService`).
* **`src/store/`:** Stores globales de Zustand:
  * `authStore.ts` (`useAuthStore`): Maneja autenticación, estado del usuario, carga, verificación de sesión y permisos (`hasRole`).
  * `themeStore.ts` (`useThemeStore`): Controla el tema `light`/`dark` (persistido en `localStorage` bajo `theme-storage`) y la clase `dark` en `document.documentElement`.
* **`src/components/`:** Componentes de UI modulares:
  * `ProtectedRoute.tsx`: Guardia de rutas. Valida si el usuario está autenticado y si cuenta con el `requiredRole` (ej. `ROLE_ADMIN`).
  * `Layout.tsx`: Estructura principal con barra de navegación superior (`Navbar`), área de contenido (`<Outlet />`) y pie de página.
  * `AuthLayout.tsx`: Contenedor compartido para vistas de autenticación.
  * `Navbar.tsx`: Barra de navegación, menú de usuario y selector de tema.
  * `customers/`: `CustomerModal.tsx`, `CustomerTable.tsx`, `CustomerTableRow.tsx`.
  * `invoices/`: `InvoiceDetailModal.tsx`, `InvoiceModal.tsx`, `InvoiceStatusBadge.tsx`, `InvoiceTable.tsx`, `InvoiceTableRow.tsx`, `invoiceHelpers.ts`.
  * `users/`: `UserModal.tsx`, `UserTable.tsx`, `UserTableRow.tsx`.
  * `ui/`: `Modal.tsx`, `PasswordInput.tsx`, `TableSkeleton.tsx`.
  * Compartidos: `Toast.tsx`, `ConfirmModal.tsx`, `Pagination.tsx`, `SearchBar.tsx`.
* **`src/pages/`:** Páginas completas asociadas a las rutas:
  * `Login.tsx` / `Register.tsx` (Rutas públicas `/login` y `/register`)
  * `Dashboard.tsx` (Métricas y resumen en `/dashboard`)
  * `Customers.tsx` (Gestión de Clientes en `/customers`)
  * `Invoices.tsx` (Gestión de Facturas en `/invoices` y `/customers/:customerId/invoices`)
  * `Users.tsx` (Gestión de Usuarios en `/users`, restringido a `ROLE_ADMIN`)

---

## 5. Guías de Estilo y UI
Este proyecto utiliza un sistema de diseño adaptable con soporte para modo claro y oscuro (`@custom-variant dark (&:where(.dark, .dark *));` en `src/index.css`), con tema oscuro por defecto.

* **Clases Personalizadas Definidas en `src/index.css`:**
  * **Efecto de Cristal:** Usa `.glass-panel` para tarjetas o contenedores destacados.
  * **Hover en Tarjetas:** Usa `.glass-card-hover` para micro-animaciones en tarjetas interactivas.
  * **Textos Estilizados:** Usa `.text-gradient` para degradados en títulos y textos destacados.
  * **Fondos Dinámicos:** Usa `.bg-gradient-premium` para fondos degradados radiales adaptables.
* **Animaciones:** Usa `.animate-pulse-slow` o `.animate-slide-down` para mejorar el feedback visual.

---

## 6. Reglas y Restricciones para Agentes de IA
Al realizar tareas en este repositorio, adhiérete estrictamente a las siguientes reglas:

1. **Definición de Tipos y Esquemas Primero:** Antes de consumir un nuevo servicio en `src/services/api.ts`, define o actualiza su tipo en `src/types/index.ts` y, si aplica validación de entrada, su esquema en `src/utils/schemas.ts`. No utilices tipos `any`.
2. **Autorización y Roles:** Al agregar botones, opciones o nuevas páginas, asegura la visibilidad y protección usando `hasRole` de `useAuthStore` (ej. `hasRole('ROLE_ADMIN')`) y `ProtectedRoute`.
3. **Manejo de API y Cookies:** No modifiques `withCredentials: true` en `src/services/api.ts`, ya que las sesiones dependen de cookies HttpOnly seguras configuradas por el backend.
4. **Preservar Comentarios:** No elimines los comentarios explicativos existentes en los componentes o configuraciones.
5. **No Crear Estilos Ad-Hoc:** Usa el sistema de diseño existente (`src/index.css`) y utilidades estándar de Tailwind CSS v4 con soporte `dark:`.
6. **Verificación:** Tras realizar cambios de código, valida con `npm run lint` y `npm run build` antes de dar la tarea por finalizada.
