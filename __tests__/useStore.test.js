import { useStore } from '../src/stores/useStore'

// Mock para localStorage
const localStorageMock = {
  getItem: jest.fn(),
  setItem: jest.fn(),
  removeItem: jest.fn(),
}
Object.defineProperty(window, 'localStorage', { value: localStorageMock })

// Mock para react-hot-toast - exportación default como función que devuelve void
jest.mock('react-hot-toast', () => {
  return {
    __esModule: true,
    default: Object.assign(
      jest.fn(),
      { success: jest.fn() }
    ),
  }
})

// Mock para uuid
jest.mock('uuid', () => ({
  v4: () => 'mock-uuid-123',
}))

describe('useStore', () => {
  beforeEach(() => {
    localStorageMock.getItem.mockReturnValue(null)
    useStore.setState({ movimientos: [], darkMode: false, sidebarOpen: true })
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  describe('Movimientos', () => {
    it('should add a movement correctly', () => {
      const movimiento = {
        fecha: '2026-06-15',
        concepto: 'Test Ingreso',
        categoria: 'negocio_servicios',
        monto: 1000,
        tipo: 'ingreso',
      }

      useStore.getState().addMovimiento(movimiento)

      const state = useStore.getState()
      expect(state.movimientos).toHaveLength(1)
      expect(state.movimientos[0]).toMatchObject(movimiento)
      expect(state.movimientos[0].id).toBe('mock-uuid-123')
    })

    it('should remove a movement by id', () => {
      useStore.setState({
        movimientos: [
          { id: '1', fecha: '2026-06-15', concepto: 'Test', categoria: 'test', monto: 100, tipo: 'ingreso' },
        ],
      })

      useStore.getState().removeMovimiento('1')

      const state = useStore.getState()
      expect(state.movimientos).toHaveLength(0)
    })

    it('should persist movements to localStorage', () => {
      const movimiento = {
        fecha: '2026-06-15',
        concepto: 'Test',
        categoria: 'test',
        monto: 100,
        tipo: 'ingreso',
      }

      useStore.getState().addMovimiento(movimiento)

      expect(localStorageMock.setItem).toHaveBeenCalledWith(
        'gasto-control-movimientos',
        expect.any(String)
      )
    })
  })

  describe('Selectors', () => {
    beforeEach(() => {
      useStore.setState({
        movimientos: [
          { id: '1', fecha: '2026-06-15', concepto: 'Ingreso', categoria: 'test', monto: 1000, tipo: 'ingreso' },
          { id: '2', fecha: '2026-06-16', concepto: 'Gasto', categoria: 'test', monto: 500, tipo: 'gasto' },
        ],
      })
    })

    it('should calculate balance correctly', () => {
      const balance = useStore.getState().getBalance()
      expect(balance).toBe(500)
    })

    it('should calculate total ingresos correctly', () => {
      const ingresos = useStore.getState().getIngresosTotales()
      expect(ingresos).toBe(1000)
    })

    it('should calculate total gastos correctly', () => {
      const gastos = useStore.getState().getGastosTotales()
      expect(gastos).toBe(500)
    })

    it('should return correct categorias negocio', () => {
      const categorias = useStore.getState().getCategoriasNegocio()
      expect(categorias).toHaveLength(6)
      expect(categorias[0]).toHaveProperty('val', 'negocio_renta')
      expect(categorias[0]).toHaveProperty('label', 'Renta Local')
    })

    it('should return correct categorias vivienda', () => {
      const categorias = useStore.getState().getCategoriasVivienda()
      expect(categorias).toHaveLength(6)
      expect(categorias[0]).toHaveProperty('val', 'vivienda_renta')
      expect(categorias[0]).toHaveProperty('label', 'Renta / Hipoteca')
    })
  })

  describe('UI State', () => {
    it('should toggle dark mode', () => {
      const initialState = useStore.getState().darkMode
      expect(initialState).toBe(false)

      useStore.getState().toggleDarkMode()

      expect(useStore.getState().darkMode).toBe(true)
    })

    it('should toggle sidebar', () => {
      const initialState = useStore.getState().sidebarOpen
      expect(initialState).toBe(true)

      useStore.getState().toggleSidebar()

      expect(useStore.getState().sidebarOpen).toBe(false)
    })

    it('should set sidebar open state', () => {
      useStore.getState().setSidebarOpen(false)

      expect(useStore.getState().sidebarOpen).toBe(false)
    })
  })

  describe('Edge Cases', () => {
    it('should handle negative balance', () => {
      useStore.setState({
        movimientos: [
          { id: '1', fecha: '2026-06-15', concepto: 'Gasto', categoria: 'test', monto: 1000, tipo: 'gasto' },
        ],
      })

      const balance = useStore.getState().getBalance()
      expect(balance).toBe(-1000)
    })

    it('should handle empty movimientos array', () => {
      useStore.setState({ movimientos: [] })

      expect(useStore.getState().getBalance()).toBe(0)
      expect(useStore.getState().getIngresosTotales()).toBe(0)
      expect(useStore.getState().getGastosTotales()).toBe(0)
    })
  })
})