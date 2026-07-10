import { useState, useEffect, useMemo } from 'react'
import { useStore } from '../stores/useStore'
import GastoForm from '../components/GastoForm'

export default function GastosNegocio() {
  const { 
    addMovimiento, 
    removeMovimiento, 
    updateMovimiento,
    movimientos, 
    getCategoriasNegocio, 
    darkMode,
    formatCurrency,
    fetchMovimientos,
    subscribeToMovimientos
  } = useStore()

  const [editingId, setEditingId] = useState(null)
  const [editFormData, setEditFormData] = useState({})

  useEffect(() => {
    fetchMovimientos()
    subscribeToMovimientos()
  }, [fetchMovimientos, subscribeToMovimientos])

  const categorias = getCategoriasNegocio()

  const handleSuccess = (data) => {
    addMovimiento(data)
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

  const handleCancelEdit = () => {
    setEditingId(null)
    setEditFormData({})
  }

  const handleUpdate = (updatedData) => {
    updateMovimiento(updatedData.id, updatedData)
    setEditingId(null)
    setEditFormData({})
  }

  const gastosNegocio = useMemo(() => 
    movimientos.filter(m => m.tipo === 'gasto' && m.categoria.startsWith('negocio')), 
    [movimientos]
  )

  return (
    <div>
      <header className="mb-8">
        <h2 className={`text-3xl font-bold ${darkMode ? 'text-white' : 'text-gray-900'}`}>Gastos del Negocio</h2>
        <p className="text-gray-500 mt-1">Renta, materiales, impuestos, nómina, insumos...</p>
      </header>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className={`lg:col-span-1 p-6 rounded-xl shadow-md h-fit ${darkMode ? 'bg-gray-800 text-gray-100' : 'bg-white'}`}>
          <h3 className="text-xl font-semibold mb-4">Registrar Gasto</h3>
          <GastoForm 
            categorias={categorias} 
            tipo="gasto" 
            onSuccess={handleSuccess}
            initialData={editingId ? editFormData : null}
            onCancel={handleCancelEdit}
          />
        </div>

        <div className={`lg:col-span-2 rounded-xl shadow-md overflow-hidden flex flex-col h-full ${darkMode ? 'bg-gray-800 text-gray-100' : 'bg-white'}`}>
          <div className="p-6 border-b border-gray-200 dark:border-gray-700">
            <h3 className="text-lg font-semibold text-gray-800 dark:text-gray-200">Historial de Gastos del Negocio</h3>
          </div>
          <div className="flex-1 overflow-x-auto">
            <table className="min-w-full text-left">
              <thead className={`text-gray-700 font-semibold text-sm uppercase ${darkMode ? 'bg-gray-700 text-gray-300' : 'bg-gray-50'}`}>
                <tr>
                  <th className="px-6 py-3">Fecha</th>
                  <th className="px-6 py-3">Concepto</th>
                  <th className="px-6 py-3">Categoría</th>
                  <th className="px-6 py-3 text-right">Monto</th>
                  <th className="px-6 py-3 text-center">Acciones</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-gray-100 dark:divide-gray-700 text-sm">
                {gastosNegocio.length > 0 ? (
                  gastosNegocio.map((m) => (
                    <tr key={m.id} className="hover:bg-gray-50 dark:hover:bg-gray-700 transition">
                      <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{m.fecha}</td>
                      <td className="px-6 py-4 font-medium text-gray-900 dark:text-gray-200">{m.concepto}</td>
                      <td className="px-6 py-4 text-gray-500 dark:text-gray-400">{m.categoria.replace(/_/g, ' ')}</td>
                      <td className="px-6 py-4 font-bold text-red-600 dark:text-red-400 text-right">{formatCurrency(m.monto)}</td>
                      <td className="px-6 py-4 text-center">
                        {editingId === m.id ? (
                          <div className="inline-flex gap-1">
                            <button
                              onClick={() => handleUpdate({...editFormData, id: m.id, tipo: 'gasto'})}
                              className="px-2 py-1 text-xs bg-amber-600 text-white rounded hover:bg-amber-700"
                            >
                              ✓
                            </button>
                            <button
                              onClick={handleCancelEdit}
                              className="px-2 py-1 text-xs border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded hover:bg-gray-50 dark:hover:bg-gray-700"
                            >
                              ✕
                            </button>
                          </div>
                        ) : (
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
                        )}
                      </td>
                    </tr>
                  ))
                ) : (
                  <tr>
                    <td colSpan="5" className="px-6 py-8 text-center text-gray-500">No hay gastos de negocio registrados todavía.</td>
                  </tr>
                )}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </div>
  )
}