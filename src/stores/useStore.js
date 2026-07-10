import { create } from 'zustand'
import { v4 as uuidv4 } from 'uuid'
import { supabase } from '../lib/supabase'
import toast from 'react-hot-toast'

const UI_KEY = 'gasto-control-ui'

function getUISettings() {
  try {
    const stored = localStorage.getItem(UI_KEY)
    if (stored) return JSON.parse(stored)
  } catch (e) {
    console.error('Error al cargar preferencias de UI:', e)
  }
  return { darkMode: false, sidebarOpen: true }
}

function formatCurrency(amount) {
  return new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount)
}

export const useStore = create((set, get) => ({
  movimientos: [],
  isLoading: false,
  isSyncing: false,
  realtimeSubscription: null,

  ...getUISettings(),

  user: null,
  session: null,
  isAuthenticated: false,

  setUser: (user) => set({ user, isAuthenticated: !!user }),
  setSession: (session) => set({ session }),

  toggleSidebar: () =>
    set((state) => {
      const newVal = !state.sidebarOpen
      localStorage.setItem(UI_KEY, JSON.stringify({ ...state, sidebarOpen: newVal }))
      return { sidebarOpen: newVal }
    }),

  setSidebarOpen: (val) =>
    set((state) => {
      localStorage.setItem(UI_KEY, JSON.stringify({ ...state, sidebarOpen: val }))
      return { sidebarOpen: val }
    }),

  toggleDarkMode: () =>
    set((state) => {
      const newVal = !state.darkMode
      localStorage.setItem(UI_KEY, JSON.stringify({ ...state, darkMode: newVal }))
      return { darkMode: newVal }
    }),

  fetchMovimientos: async () => {
    const { user } = get()
    if (!user) return

    set({ isLoading: true })
    const { data, error } = await supabase
      .from('movimientos')
      .select('*')
      .eq('user_id', user.id)
      .order('fecha', { ascending: false })

    if (error) {
      toast.error('Error cargando movimientos')
      console.error(error)
    } else {
      set({ movimientos: data || [], isLoading: false })
    }
  },

  subscribeToMovimientos: () => {
    const { user, realtimeSubscription } = get()
    if (!user || realtimeSubscription) return

    const channel = supabase
      .channel('movimientos_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'movimientos',
          filter: `user_id=eq.${user.id}`
        },
        (payload) => {
          const { eventType, new: newRecord, old: oldRecord } = payload
          const { movimientos } = get()

          if (eventType === 'INSERT') {
            // Evitar duplicados: solo agregar si no existe
            const exists = movimientos.some((m) => m.id === newRecord.id)
            if (!exists) {
              set({ movimientos: [newRecord, ...movimientos] })
              toast.success('Nuevo movimiento sincronizado', { icon: '🔄' })
            }
          } else if (eventType === 'UPDATE') {
            set({
              movimientos: movimientos.map((m) => (m.id === newRecord.id ? newRecord : m))
            })
            toast('Movimiento actualizado', { icon: '🔄' })
          } else if (eventType === 'DELETE') {
            set({ movimientos: movimientos.filter((m) => m.id !== oldRecord.id) })
            toast('Movimiento eliminado', { icon: '🗑️' })
          }
        }
      )
      .subscribe()

    set({ realtimeSubscription: channel })
  },

  unsubscribeFromMovimientos: () => {
    const { realtimeSubscription } = get()
    if (realtimeSubscription) {
      supabase.removeChannel(realtimeSubscription)
      set({ realtimeSubscription: null })
    }
  },

  addMovimiento: async (movimiento) => {
    const { user, movimientos } = get()
    if (!user) return

    const optimisticId = uuidv4()
    const optimisticMovimiento = { ...movimiento, id: optimisticId, user_id: user.id, created_at: new Date().toISOString() }

    set({ movimientos: [optimisticMovimiento, ...movimientos] })
    toast.success('¡Registro agregado!')

    const { data, error } = await supabase
      .from('movimientos')
      .insert({ ...movimiento, user_id: user.id })
      .select()
      .single()

    if (error) {
      set({ movimientos: movimientos.filter((m) => m.id !== optimisticId) })
      toast.error('Error guardando: ' + error.message)
      console.error(error)
    } else {
      set({ movimientos: movimientos.map((m) => (m.id === optimisticId ? data : m)) })
    }
  },

  removeMovimiento: async (id) => {
    const { user, movimientos } = get()
    if (!user) return

    const removed = movimientos.find((m) => m.id === id)
    set({ movimientos: movimientos.filter((m) => m.id !== id) })
    toast('Registro eliminado', { icon: '🗑️' })

    const { error } = await supabase.from('movimientos').delete().eq('id', id).eq('user_id', user.id)

    if (error) {
      set({ movimientos: [...movimientos, removed].sort((a, b) => new Date(b.fecha) - new Date(a.fecha)) })
      toast.error('Error eliminando: ' + error.message)
      console.error(error)
    }
  },

  updateMovimiento: async (id, updates) => {
    const { user, movimientos } = get()
    if (!user) return

    const original = movimientos.find((m) => m.id === id)
    const updated = { ...original, ...updates }

    set({ movimientos: movimientos.map((m) => (m.id === id ? updated : m)) })

    const { data, error } = await supabase
      .from('movimientos')
      .update(updates)
      .eq('id', id)
      .eq('user_id', user.id)
      .select()
      .single()

    if (error) {
      set({ movimientos: movimientos.map((m) => (m.id === id ? original : m)) })
      toast.error('Error actualizando: ' + error.message)
      console.error(error)
    } else {
      set({ movimientos: movimientos.map((m) => (m.id === id ? data : m)) })
      toast.success('¡Registro actualizado!')
    }
  },

  getBalance: () => {
    const { movimientos } = get()
    return movimientos.reduce((acc, curr) => (curr.tipo === 'ingreso' ? acc + curr.monto : acc - curr.monto), 0)
  },

  getGastosTotales: () => {
    const { movimientos } = get()
    return movimientos.filter((m) => m.tipo === 'gasto').reduce((acc, curr) => acc + curr.monto, 0)
  },

  getIngresosTotales: () => {
    const { movimientos } = get()
    return movimientos.filter((m) => m.tipo === 'ingreso').reduce((acc, curr) => acc + curr.monto, 0)
  },

  formatCurrency,

  getCategoriasNegocio: () => [
    { val: 'negocio_renta', label: 'Renta Local' },
    { val: 'negocio_material', label: 'Material y Herramienta' },
    { val: 'negocio_gobierno', label: 'Pagos Gobierno (Impuestos)' },
    { val: 'negocio_nomina', label: 'Nómina Empleados' },
    { val: 'negocio_insumos', label: 'Insumos' },
    { val: 'negocio_otros', label: 'Otros (Negocio)' },
  ],

  getCategoriasVivienda: () => [
    { val: 'vivienda_renta', label: 'Renta / Hipoteca' },
    { val: 'vivienda_luz', label: 'Luz y Electricidad' },
    { val: 'vivienda_gas', label: 'Gas' },
    { val: 'vivienda_agua', label: 'Agua' },
    { val: 'vivienda_comida', label: 'Comida y Despensa' },
    { val: 'vivienda_otros', label: 'Otros (Vivienda)' },
  ],

  getCategoriasIngresos: () => [
    { val: 'negocio_servicios', label: 'Servicios (Corte, Peinado, etc.)' },
    { val: 'negocio_ventas', label: 'Venta de Productos' },
    { val: 'negocio_otros_ing', label: 'Otros Ingresos' },
  ],
}))