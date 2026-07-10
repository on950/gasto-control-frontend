# GastoControl - Sistema de Control de Gastos e Ingresos

> Aplicación web para la gestión financiera personal y de negocio (peluquería y vivienda).

---

## 📋 Tabla de Contenidos

- [Descripción](#descripción)
- [Características](#características)
- [Tecnologías](#tecnologías)
- [Instalación](#instalación)
- [Uso](#uso)
- [Estructura del Proyecto](#estructura-del-proyecto)
- [Scripts Disponibles](#scripts-disponibles)
- [Componentes Principales](#componentes-principales)
- [Store (Estado Global)](#store-estado-global)
- [Optimizaciones](#optimizaciones)
- [Mejoras Futuras](#mejoras-futuras)

---

## 📝 Descripción

**GastoControl** es una aplicación de control de gastos e ingresos diseñada específicamente para gestionar las finanzas de una peluquería y los gastos de vivienda personal. Permite registrar, visualizar y eliminar movimientos financieros de manera intuitiva y organizada.

La aplicación está construida con **React** y utiliza **Vite** como herramienta de build, ofreciendo un rendimiento óptimo y una experiencia de desarrollo moderna.

---

## ✨ Características

- **Dashboard interactivo**: Resumen visual del balance total, ingresos y gastos
- **Gestión de ingresos**: Registro de servicios, ventas de productos y otros ingresos
- **Gastos de negocio**: Control de renta, materiales, impuestos, nómina, insumos
- **Gastos de vivienda**: Administración de renta, servicios (luz, agua, gas), comida
- **Persistencia de datos**: Almacenamiento local mediante localStorage
- **Interfaz responsive**: Diseño adaptable a móviles, tablets y escritorio
- **Modo oscuro**: Soporte completo para tema dark/light
- **Notificaciones**: Feedback visual con react-hot-toast
- **Formularios validados**: Validación robusta con react-hook-form y yup
- **Categorización**: Clasificación automática de movimientos por tipo
- **Eliminación de registros**: Gestión completa del ciclo de vida de los datos

---

## 🛠️ Tecnologías

| Tecnología | Versión | Propósito |
|------------|---------|-----------|
| React | ^18.3.1 | Biblioteca UI |
| Vite | ^5.3.1 | Build tool y dev server |
| React Router | ^6.23.1 | Enrutamiento |
| Zustand | ^4.5.2 | Gestión de estado global |
| Tailwind CSS | ^3.4.4 | Framework de estilos |
| React Hook Form | ^7.80.0 | Manejo de formularios |
| Yup | ^1.7.1 | Validación de esquemas |
| React Hot Toast | ^2.6.0 | Notificaciones toast |
| UUID | ^9.0.1 | Generación de IDs únicos |
| Jest | ^30.4.2 | Testing framework |
| Testing Library | ^16.3.2 | Testing de componentes React |

---

## 🚀 Instalación

### Requisitos previos

- [Node.js](https://nodejs.org/) (versión 18 o superior)
- [npm](https://www.npmjs.com/) (viene incluido con Node.js)

### Pasos de instalación

1. **Clonar el repositorio**:

```bash
git clone <url-del-repositorio>
cd gasto-control-frontend
```
 beaten```.bash
npm install
```

3. **Iniciar el servidor de desarrollo**:

```bash
npm run dev
```

La aplicación estará disponible en `http://localhost:5173` (o el puerto que indique Vite).

---

## 📖 Uso

### Acceso a la aplicación

La aplicación cuenta con las siguientes rutas principales:

| Ruta | Descripción |
|------|-------------|
| `/` | Dashboard principal |
| `/ingresos` | Registro y gestión de ingresos |
| `/gastos-negocio` | Registro y gestión de gastos del negocio |
| `/gastos-vivienda` | Registro y gestión de gastos de vivienda |

### Flujo de trabajo típico

1. **Dashboard**: Visualiza el balance general, ingresos totales y gastos totales
2. **Registrar movimiento**: Navega a la sección correspondiente y completa el formulario
3. **Revisar historial**: Consulta el historial de movimientos en cada sección
4. **Eliminar registro**: Usa el botón de eliminar (🗑️) en cualquier tabla

### Gestión de datos

- Los datos se almacenan automáticamente en el `localStorage` del navegador
- Las preferencias de UI (modo oscuro, sidebar abierto/cerrado) también se persisten
- Al iniciar sin datos, la aplicación carga registros de ejemplo para demostración

---

## 📁 Estructura del Proyecto

```
gasto-control-frontend/
├── __tests__/              # Tests unitarios (pendientes)
├── dist/                   # Build de producción (generado)
├── node_modules/           # Dependencias (no versionar)
├── public/                 # Assets estáticos
├── src/
│   ├── components/         # Componentes reutilizables
│   │   ├── GastoForm.jsx   # Formulario genérico de gastos
│   │   └── Layout.jsx      # Layout principal con sidebar
│   ├── pages/              # Páginas/vistas de la aplicación
│   │   ├── Dashboard.jsx   # Panel de control principal
│   │   ├── Ingresos.jsx   # Gestión de ingresos
│   │   ├── GastosNegocio.jsx    # Gastos del negocio
│   │   └── GastosVivienda.jsx   # Gastos de vivienda
│   ├── stores/             # Store de Zustand (estado global)
│   │   └── useStore.js     # Store principal con persistencia
│   ├── App.jsx             # Componente raíz con rutas
│   ├── main.jsx            # Punto de entrada React
│   └── index.css           # Estilos globales y Tailwind
├── index.html              # HTML principal
├── package.json            # Dependencias y scripts
├── vite.config.js          # Configuración de Vite
├── tailwind.config.js      # Configuración de Tailwind CSS
├── postcss.config.js       # Configuración de PostCSS
├── jest.config.cjs         # Configuración de Jest
├── jest.setup.cjs          # Setup de Jest
└── babel.config.cjs        # Configuración de Babel
```

---

## 🔧 Scripts Disponibles

| Script | Descripción |
|--------|-------------|
| `npm run dev` | Inicia servidor de desarrollo con Vite |
| `npm run build` | Genera build de producción en `dist/` |
| `npm run preview` | Previsualiza el build de producción |
| `npm test` | Ejecuta tests con Jest |
| `npm run test:watch` | Ejecuta tests en modo watch |

---

## 🧩 Componentes Principales

### Layout (`src/components/Layout.jsx`)

- Layout principal con sidebar navegable
- Soporte para tema oscuro/claro
- Menú responsive para móviles (hamburger menu)
- Sidebar colapsable
- Navegación activa con estilos visuales

### GastoForm (`src/components/GastoForm.jsx`)

- Formulario reutilizable para registrar gastos/ingresos
- Validación con react-hook-form + yup
- Campos: fecha, concepto, categoría, monto
- Manejo de errores y reset automático

### Dashboard (`src/pages/Dashboard.jsx`)

- Resumen financiero con 3 tarjetas informativas (Balance, Ingresos, Gastos)
- Tabla de últimos 5 movimientos
- Accesos rápidos a formularios de registro
- Eliminación de registros directamente desde el dashboard

### Páginas de Gastos/Ingresos

Todas las páginas siguen un patrón consistente:
- Formulario de registro en la izquierda (1/3 del ancho)
- Tabla de historial a la derecha (2/3 del ancho)
- Categorías específicas según el tipo de movimiento

---

## 🗃️ Store (Estado Global)

El estado se maneja con **Zustand** en `src/stores/useStore.js`:

### Estado inicial

- `movimientos`: Array de movimientos financieros (cargados de localStorage o datos de ejemplo)
- `darkMode`: Booleano para tema oscuro
- `sidebarOpen`: Booleano para controlar el sidebar

### Acciones principales

| Acción | Descripción |
|--------|-------------|
| `addMovimiento(movimiento)` | Agrega un nuevo movimiento |
| `removeMovimiento(id)` | Elimina un movimiento por ID |
| `toggleDarkMode()` | Alterna entre tema claro y oscuro |
| `toggleSidebar()` | Abre/cierra el sidebar |
| `setSidebarOpen(val)` | Establece estado del sidebar |

### Selectores (computed values)

| Selector | Descripción |
|----------|-------------|
| `getBalance()` | Calcula el balance total (ingresos - gastos) |
| `getGastosTotales()` | Suma de todos los gastos |
| `getIngresosTotales()` | Suma de todos los ingresos |
| `getCategoriasNegocio()` | Retorna categorías de gastos de negocio |
| `getCategoriasVivienda()` | Retorna categorías de gastos de vivienda |

### Persistencia

- **Movimientos**: Se guardan en `localStorage` bajo la clave `gasto-control-movimientos`
- **UI**: Se guardan en `localStorage` bajo la clave `gasto-control-ui`

---

## ⚡ Optimizaciones

1. **useMemo** en listas filtradas para evitar recálculos innecesarios
2. **React.memo implícito** mediante selectores de Zustand (evita re-renders innecesarios)
3. **Lazy rendering** con condicionales en tablas vacías
4. **Persistencia inteligente**: solo se和不connecesaria  
5. **Formularios controlados** con react-hook-form para mejor performance
6. **Validación del lado del cliente** para evitar peticiones/red al servidor innecesarias (ya que es localStorage)

---

## 🔮 Mejoras Futuras

### Visualización de Datos

- [ ] Gráficas de barras para ingresos vs gastos mensuales
- [ ] Gráfica circular para distribución de categorías
- [ ] Tendencias y comparativas por período

### Funcionalidades

- [ ] Exportación a PDF/Excel
- [ ] Filtros por rango de fechas
- [ ] Búsqueda de movimientos
- [ ] Edición de registros existentes
- [ ] Duplicación de registros frecuentes

### Técnicas

- [ ] Tests unitarios y de integración
- [ ] Integración con backend/API real
- [ ] Autenticación de usuarios
- [ ] Sincronización en la nube
- [ ] Progressive Web App (PWA)

所有这些  

---

## 👥 Autor

Emilio (Tu Nombre Aquí)

## 📄 Licencia

MIT License - ver [LICENSE](LICENSE) para más detalles.

---

## 🤝 Contribuciones

Las contribuciones son bienvenidas. Por favor, abre un issue o pull request para discutir cambios importantes.

---

> **Nota**: Este proyecto fue creado como herramienta personal de gestión financiera. Para entornos de producción con múltiples usuarios, se recomienda implementar un backend seguro y base de datos persistente.