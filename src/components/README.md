# Componentes Reutilizables

## GastoForm.jsx

Formulario genérico para registrar gastos e ingresos.

### Props

| Prop | Tipo | Requerido | Descripción |
|------|------|-----------|-------------|
| `categorias` | Array | Sí | Lista de `{ val, label }` para el select |
| `tipo` | String | Sí | Tipo de movimiento: `'ingreso'` o `'gasto'` |
| `onSuccess` | Function | Sí | Callback con los datos del formulario |

### Validación
- Usa `react-hook-form` + `yup`
- Campos requeridos: fecha, concepto, categoría, monto
- Monto debe ser número positivo
- Concepto mínimo 3 caracteres

### Ejemplo de uso

```jsx
import GastoForm from './components/GastoForm'
import { useStore } from '../stores/useStore'

function MiPagina() {
  const addMovimiento = useStore(state => state.addMovimiento)
  const categorias = [
    { val: 'mi_categoria', label: 'Mi Categoría' }
  ]

  return (
    <GastoForm 
      categorias={categorias}
      tipo="gasto"
      onSuccess={(data) => addMovimiento(data)}
    />
  )
}
```

---

## Layout.jsx

Layout principal de la aplicación con sidebar, navegación y soporte de tema oscuro.

### Funcionalidades
- Sidebar colapsable (w-64 / w-20 en desktop)
- Menú móvil con overlay
- Toggle de tema oscuro/claro
- Navegación activa con estilos
- Persistencia de preferencias de UI

### Items de Navegación
- Dashboard (`/`)
- Gastos Negocio (`/gastos-negocio`)
- Gastos Vivienda (`/gastos-vivienda`)
- Ingresos (`/ingresos`)

### Estado de UI manejado
- `sidebarOpen`: Estado del sidebar
- `darkMode`: Tema activo
- `mobileMenuOpen`: Menú móvil desplegado