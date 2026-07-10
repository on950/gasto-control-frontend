# AGENTS.md - GastoControl Frontend

> Contexto y guías para agentes de IA que trabajen en este proyecto.

---

## Contexto del Proyecto

**GastoControl** es una aplicación de gestión financiera personal y de negocio para una peluquería y vivienda. Es un proyecto frontend construido con React + Vite que actualmente utiliza localStorage para persistencia de datos.

---

## Convenciones de Código

### Estilo
- Usa **functional components** con hooks
- Preferir **arrow functions** para componentes pequeños, **function declarations** para páginas
- Usar **tailwind classes** para estilos (no CSS modules ni styled-components)
- Seguir convenciones de **React Hooks** (no hooks condicionales, siempre al inicio)

### Estructura de archivos
```
src/
  components/  # Componentes reutilizables (Layout, GastoForm)
  pages/       # Páginas/vistas (Dashboard, Ingresos, Gastos*)
  stores/      # Zustand stores (useStore.js)
```

### Patrones establecidos
1. **Validación de formularios**: react-hook-form + yup (ver GastoForm.jsx)
2. **Estado global**: Zustand con persistencia en localStorage (ver useStore.js)
3. **Rutas**: React Router v6 con Layout anidado (ver App.jsx)
4. **Moneda**: Siempre usar `Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' })`
5. **IDs**: Generar con `uuid` para movimientos nuevos
6. **Notificaciones**: Usar `toast` de react-hot-toast para feedback

### Decisiones técnicas clave

| Decisión | Justificación |
|----------|-------------|
| localStorage en lugar de API | MVP sin backend. Datos locales para un solo usuario |
| Zustand en lugar de Redux/Context | Más ligero, menos boilerplate |
| React Hook Form + Yup | Validación declarativa y performante |
| Tailwind CSS | Estilos rápidos sin salir de JSX |
| Vite | Build rápido y DX moderna |

### Dependencias críticas

```json
{
  "react": "^18.3.1",
  "react-router-dom": "^6.23.1",
  "zustand": "^4.5.2",
  "tailwindcss": "^3.4.4",
  "react-hook-form": "^7.80.0",
  "yup": "^1.7.1",
  "react-hot-toast": "^2.6.0",
  "uuid": "^9.0.1"
}
```

---

## Estado Actual

### Funcionalidades implementadas ✅
- ✅ Dashboard con resumen financiero
- ✅ Registro de ingresos (servicios, ventas, otros)
- ✅ Registro de gastos de negocio (renta, materiales, impuestos, nómina, insumos)
- ✅ Registro de gastos de vivienda (renta, luz, gas, agua, comida)
- ✅ Tablas de historial con eliminación
- ✅ Persistencia en localStorage
- ✅ Tema oscuro/claro
- ✅ Responsive design (sidebar, menú móvil)
- ✅ Formularios validados
- ✅ Notificaciones toast

### Funcionalidades pendientes / roadmap
- 🔄 Visualización de datos (gráficas/charts) - ***DISCUTIR CON USUARIO***
- 🔄 Actualizar fechas de datos de ejemplo - ***DISCUTIR CON USUARIO***
- ⬜ Tests unitarios y de integración
- ⬜ Edit/Update de registros
- ⬜ Filtros por fecha/categoría
- ⬜ Exportación a PDF/Excel
- ⬜ Backend/API real
- ⬜ Autenticación de usuarios

---

## Notas para Agentes

### Antes de hacer cambios
1. Revisa siempre el `store` (`useStore.js`) para entender la estructura de datos
2. Los formularios nuevos deben usar el patrón `GastoForm.jsx` (react-hook-form + yup)
3. Las categorías son strings con formato `prefijo_subcategoria`:
   - `negocio_*` → gastos del negocio
   - `vivienda_*` → gastos de vivienda
   - `negocio_*` con tipo `ingreso` → ingresos

### Consideraciones de UI
- El sidebar tiene un tamaño de: abierto `w-64`, cerrado `w-20` (en desktop)
- Las tablas deben tener la clase `overflow-x-auto` para scroll horizontal en móviles
- El modo oscuro se activa con la clase `dark` en `<html>`
- Colores principales: teal (primario), green (ingresos), red (gastos)

### Datos de ejemplo (localStorage vacío)
Si el usuario borra localStorage, se cargan estos datos iniciales:

```javascript
[
  { id: 1, fecha: '2024-01-15', concepto: 'Venta productos capilares', tipo: 'ingreso', categoria: 'negocio_servicios', monto: 2500.00 },
  { id: 2, fecha: '2024-01-16', concepto: 'Pago Renta Local', tipo: 'gasto', categoria: 'negocio_renta', monto: 8500.00 },
  { id: 3, fecha: '2024-01-17', concepto: 'Pago CFE', tipo: 'gasto', categoria: 'vivienda_luz', monto: 850.00 }
]
```

---

## Comandos útiles

```bash
# Desarrollo
npm run dev

# Build
npm run build

# Tests
npm test
npm run test:watch

# Preview producción
npm run preview
```

---

> **Última actualización**: Junio 2026
> **Contexto**: Documentación generada para facilitar trabajo de agentes de IA en el proyecto.