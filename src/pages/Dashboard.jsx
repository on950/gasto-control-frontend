import { useState, useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useStore } from '../stores/useStore'

export default function Dashboard() {
  const { 
    movimientos, 
    removeMovimiento, 
    formatCurrency, 
    getBalance, 
    getGastosTotales, 
    getIngresosTotales,
    getCategoriasNegocio,
    getCategoriasVivienda,
    getCategoriasIngresos,
    fetchMovimientos,
    subscribeToMovimientos,
    isLoading,
    updateMovimiento
  } = useStore()
  const [editingId, setEditingId] = useState(null)
  const [editFormData, setEditFormData] = useState({})

  useEffect(() => {
    fetchMovimientos()
    subscribeToMovimientos()
  }, [fetchMovimientos, subscribeToMovimientos])

  const balance = getBalance()
  const totalGastos = getGastosTotales()
  const totalIngresos = getIngresosTotales()
  const movimientosRecientes = [...movimientos].slice(0, 5)

  const getCategorias = (categoria) => {
    if (categoria.startsWith('negocio')) return getCategoriasNegocio()
    if (categoria.startsWith('vivienda')) return getCategoriasVivienda()
    return getCategoriasIngresos()
  }

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="animate-spin rounded-full h-12 w-12 border-4 border-teal-500 border-t-transparent"></div>
      </div>
    )
  }

  const handleEdit = (movimiento) => {
    setEditingId(movimiento.id)
    setEditFormData({
      fecha: movimiento.fecha,
      concepto: movimiento.concepto,
      categoria: movimiento.categoria,
      monto: movimiento.monto
    })
  }

  const handleFormChange = (e) => {
    const { name, value } = e.target
    setEditFormData(prev => ({ ...prev, [name]: name === 'monto' ? parseFloat(value) || 0 : value }))
  }

  const handleUpdate = (e) => {
    e.preventDefault()
    const formData = new FormData(e.target)
    const data = {
      id: formData.get('id'),
      fecha: formData.get('fecha'),
      concepto: formData.get('concepto'),
      categoria: formData.get('categoria'),
      monto: parseFloat(formData.get('monto')) || 0
    }
    updateMovimiento(data.id, data)
    setEditingId(null)
    setEditFormData({})
  }

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditFormData({})
  }

  const isEditing = (id) => editingId === id

  const renderActions = (m) => {
    if (isEditing(m.id)) {
      const categorias = getCategorias(m.categoria)
      return (
        <form onSubmit={handleUpdate} className="inline-flex gap-1 flex-wrap">
          <input type="hidden" name="id" value={m.id} />
          <input
            type="date"
            name="fecha"
            defaultValue={editFormData.fecha || m.fecha}
            onChange={handleFormChange}
            className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
            required
          />
          <input
            type="text"
            name="concepto"
            defaultValue={editFormData.concepto || m.concepto}
            onChange={handleFormChange}
            className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white w-32"
            required
            minLength={3}
          />
          <select
            name="categoria"
            defaultValue={editFormData.categoria || m.categoria}
            onChange={handleFormChange}
            className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white"
            required
          >
            {categorias.map((cat) => (
              <option key={cat.val} value={cat.val}>{cat.label}</option>
            ))}
          </select>
          <input
            type="number"
            step="0.01"
            name="monto"
            defaultValue={editFormData.monto || m.monto}
            onChange={handleFormChange}
            className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 rounded dark:bg-gray-700 dark:text-white w-20"
            required
            min="0.01"
          />
          <button type="submit" className="px-2 py-1 text-xs bg-amber-600 text-white rounded hover:bg-amber-700">✓</button>
          <button type="button" onClick={handleCancelEdit} className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-50 dark:hover:bg-gray-700">✕</button>
        </form>
      )
    }
    return (
      <div className="flex items-center justify-center gap-1">
        <button
          onClick={() => handleEdit(m)}
          className="text-amber-600 hover:text-amber-800 font-medium text-sm"
          title="Editar"
        >
          ✏️
        </button>
        <button
          onClick={() => removeMovimiento(m.id)}
          className="text-red-600 hover:text-red-800 font-medium text-sm"
          title="Eliminar"
        >
          🗑️
        </button>
      </div>
    )
  }

  return (
    <div className="space-y-8">
      <header className="mb-8">
        <h2 className="text-3xl font-bold text-gray-900 dark:text-white">Panel de Control</h2>
        <p className="text-gray-600 mt-1 dark:text-gray-400">Resumen General de tu Negocio y Vivienda</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border-l-4 border-teal-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase">Balance Total</p>
              <p className={`text-3xl font-extrabold mt-2 ${balance >= 0 ? 'text-teal-600 dark:text-teal-400' : 'text-red-600 dark:text-red-400'}`}>
                {formatCurrency(balance)}
              </p>
            </div>
            <div className="p-3 bg-teal-100 dark:bg-teal-900 rounded-full text-teal-600 dark:text-teal-400" aria-hidden="true">
              🏦
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border-l-4 border-green-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase">Total Ingresos</p>
              <p className="text-3xl font-extrabold text-green-600 dark:text-green-400 mt-2">{formatCurrency(totalIngresos)}</p>
            </div>
            <div className="p-3 bg-green-100 dark:bg-green-900 rounded-full text-green-600 dark:text-green-400" aria-hidden="true">
              📈
            </div>
          </div>
        </div>

        <div className="bg-white dark:bg-gray-800 p-6 rounded-xl shadow-md border-l-4 border-red-500">
          <div className="flex items-center justify-between">
            <div>
              <p className="text-sm font-medium text-gray-500 dark:text-gray-400 uppercase">Total Gastos</p>
              <p className="text-3xl font-extrabold text-red-600 dark:text-red-400 mt-2">{formatCurrency(totalGastos)}</p>
            </div>
            <div className="p-3 bg-red-100 dark:bg-red-900 rounded-full text-red-600 dark:text-red-400" aria-hidden="true">
              📉
            </div>
          </div>
        </div>
      </div>

      <div className="bg-white dark:bg-gray-800 rounded-xl shadow-md overflow-hidden">
        <div className="p-6 border-b border-gray-100 dark:border-gray-700 flex md:flex-row flex-col justify-between md:items-center gap-4">
          <h3 className="text-xl font-semibold text-gray-800 dark:text-gray-100">Últimos Movimientos</h3>
          <div className="flex gap-3">
            <Link to="/gastos-negocio" className="px-4 py-2 bg-teal-600 text-white rounded-md font-medium hover:bg-teal-700 transition text-center text-sm focus-visible:ring-2 focus-visible:ring-teal-400 focus-visible:ring-offset-2">+ Gasto Negocio</Link>
            <Link to="/gastos-vivienda" className="px-4 py-2 bg-purple-600 text-white rounded-md font-medium hover:bg-purple-700 transition text-center text-sm focus-visible:ring-2 focus-visible:ring-purple-400 focus-visible:ring-offset-2">+ Gasto Vivienda</Link>
            <Link to="/ingresos" className="px-4 py-2 bg-green-600 text-white rounded-md font-medium hover:bg-green-700 transition text-center text-sm focus-visible:ring-2 focus-visible:ring-green-400 focus-visible:ring-offset-2">+ Ingreso</Link>
          </div>
        </div>

        <div className="overflow-x-auto">
          <table className="min-w-full text-left">
            <thead className="bg-gray-50 dark:bg-gray-700 text-gray-700 dark:text-gray-300 font-semibold text-sm uppercase">
              <tr>
                <th scope="col" className="px-6 py-3">Fecha</th>
                <th scope="col" className="px-6 py-3">Concepto</th>
                <th scope="col" className="px-6 py-3">Categoría</th>
                <th scope="col" className="px-6 py-3 text-right">Monto</th>
                <th scope="col" className="px-6 py-3 text-center">Acciones</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 text-sm">
              {movimientosRecientes.length > 0 ? (
                movimientosRecientes.map((m) => (
                  <tr key={m.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                    <td className="px-6 py-3 text-gray-500 dark:text-gray-400">{m.fecha}</td>
                    <td className="px-6 py-3 font-medium text-gray-900 dark:text-gray-100">{m.concepto}</td>
                    <td className="px-6 py-3 text-gray-500 dark:text-gray-400">{m.categoria.replace(/_/g, ' ')}</td>
                    <td className={`px-6 py-3 font-bold text-right ${m.tipo === 'ingreso' ? 'text-green-600 dark:text-green-400' : 'text-red-600 dark:text-red-400'}`}>
                      {formatCurrency(m.monto)}
                    </td>
                    <td className="px-6 py-3 text-center">
                      {renderActions(m)}
                    </td>
                  </tr>
                ))
              ) : (
                <tr>
                  <td colSpan="5" className="px-6 py-8 text-center text-gray-500">
                    No hay movimientos registrados todavía. Comienza agregando un gasto o ingreso.
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}