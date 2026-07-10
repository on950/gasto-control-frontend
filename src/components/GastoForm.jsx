import { useId, useEffect } from 'react'
import { useForm } from 'react-hook-form'
import { yupResolver } from '@hookform/resolvers/yup'
import * as yup from 'yup'

const schema = yup.object({
  fecha: yup.string().required('La fecha es requerida'),
  concepto: yup.string().required('El concepto es requerido').min(3, 'Mínimo 3 caracteres'),
  categoria: yup.string().required('Selecciona una categoría'),
  monto: yup.number().typeError('Debe ser un número').positive('Debe ser mayor a 0').required('El monto es requerido')
})

function GastoForm({ categorias, tipo, onSuccess, initialData, onCancel }) {
  const fechaId = useId()
  const conceptoId = useId()
  const categoriaId = useId()
  const montoId = useId()

  const isEditing = !!initialData

  const { register, handleSubmit, reset, setValue, formState: { errors } } = useForm({
    resolver: yupResolver(schema),
    defaultValues: {
      categoria: categorias[0]?.val || ''
    }
  })

  useEffect(() => {
    if (initialData) {
      setValue('fecha', initialData.fecha)
      setValue('concepto', initialData.concepto)
      setValue('categoria', initialData.categoria)
      setValue('monto', initialData.monto)
    }
  }, [initialData, setValue])

  const onSubmit = (data) => {
    const payload = { ...data, tipo, monto: parseFloat(data.monto) }
    if (isEditing) {
      payload.id = initialData.id
    }
    onSuccess(payload)
    if (!isEditing) reset()
  }

  return (
    <form onSubmit={handleSubmit(onSubmit)} className="space-y-4">
      <div>
        <label htmlFor={fechaId} className="block text-sm font-medium text-gray-700 dark:text-gray-300">Fecha</label>
        <input id={fechaId} type="date" {...register('fecha')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus-visible:border-teal-500 focus-visible:ring-teal-500 dark:bg-gray-700 dark:text-white" />
        {errors.fecha && <p role="alert" className="text-red-500 text-xs mt-1">{errors.fecha.message}</p>}
      </div>
      <div>
        <label htmlFor={conceptoId} className="block text-sm font-medium text-gray-700 dark:text-gray-300">Concepto</label>
        <input id={conceptoId} type="text" {...register('concepto')} placeholder="Ej. Renta Mensual" className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus-visible:border-teal-500 focus-visible:ring-teal-500 dark:bg-gray-700 dark:text-white" />
        {errors.concepto && <p role="alert" className="text-red-500 text-xs mt-1">{errors.concepto.message}</p>}
      </div>
      <div>
        <label htmlFor={categoriaId} className="block text-sm font-medium text-gray-700 dark:text-gray-300">Categoría</label>
        <select id={categoriaId} {...register('categoria')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus-visible:border-teal-500 focus-visible:ring-teal-500 dark:bg-gray-700 dark:text-white">
          {categorias.map((cat) => (
            <option key={cat.val} value={cat.val}>{cat.label}</option>
          ))}
        </select>
        {errors.categoria && <p role="alert" className="text-red-500 text-xs mt-1">{errors.categoria.message}</p>}
      </div>
      <div>
        <label htmlFor={montoId} className="block text-sm font-medium text-gray-700 dark:text-gray-300">Monto (MXN)</label>
        <input id={montoId} type="number" step="0.01" {...register('monto')} className="mt-1 block w-full rounded-md border-gray-300 shadow-sm focus-visible:border-teal-500 focus-visible:ring-teal-500 dark:bg-gray-700 dark:text-white" />
        {errors.monto && <p role="alert" className="text-red-500 text-xs mt-1">{errors.monto.message}</p>}
      </div>
      <div className="flex gap-2">
        <button
          type="submit"
          className={`flex-1 px-4 py-2 rounded-md font-medium transition focus-visible:ring-2 focus-visible:ring-offset-2 ${
            isEditing
              ? 'bg-amber-600 text-white hover:bg-amber-700 focus-visible:ring-amber-400'
              : 'bg-teal-600 text-white hover:bg-teal-700 focus-visible:ring-teal-400'
          }`}
        >
          {isEditing ? 'Actualizar' : 'Guardar'}
        </button>
        {isEditing && onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="flex-1 px-4 py-2 border border-gray-300 dark:border-gray-600 text-gray-700 dark:text-gray-300 rounded-md font-medium hover:bg-gray-50 dark:hover:bg-gray-700 transition focus-visible:ring-2 focus-visible:ring-gray-400 focus-visible:ring-offset-2"
          >
            Cancelar
          </button>
        )}
      </div>
    </form>
  )
}

export default GastoForm