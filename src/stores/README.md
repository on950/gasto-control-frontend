# Store - Estado Global

## Archivos

- `useStore.js` - Store principal de Zustand con persistencia en localStorage

## Estructura del Estado

```javascript
{
  movimientos: [],      // Array de registros financieros
  darkMode: false,      // Tema oscuro activo/desactivado
  sidebarOpen: true     // Sidebar abierto/cerrado
}
```

## Acciones Principales

### UI
- `toggleSidebar()` - Alterna entre sidebar abierto/cerrado
- `setSidebarOpen(val)` - Establece estado del sidebar
- `toggleDarkMode()` - Alterna entre tema claro y oscuro

### Datos
- `addMovimiento(movimiento)` - Agrega un nuevo registro financiero (genera ID con uuid)
- `removeMovimiento(id)` - Elimina un registro por ID

### Selectores Computados
- `getBalance()` - Calcula balance total (ingresos - gastos)
- `getGastosTotales()` - Suma de gastos
- `getIngresosTotales()` - Suma de ingresos
- `getCategoriasNegocio()` - Retorna array de categorías de negocio
- `getCategoriasVivienda()` - Retorna array de categorías de vivienda

## Persistencia

- **movimientos**: localStorage bajo `gasto-control-movimientos`
- **UI settings**: localStorage bajo `gasto-control-ui`

## Datos de Ejemplo

Al iniciar con localStorage vacío, se cargan 3 registros de ejemplo.