import React from 'react'
import { render, screen, fireEvent, act } from '@testing-library/react'
import { useStore } from '../../stores/useStore'
import GastosNegocio from '../GastosNegocio'

// Mock the store
jest.mock('../../stores/useStore')

const mockAddMovimiento = jest.fn()
const mockRemoveMovimiento = jest.fn()

describe('GastosNegocio', () => {
  beforeEach(() => {
    useStore.mockImplementation((selector) => {
      const state = {
        addMovimiento: mockAddMovimiento,
        removeMovimiento: mockRemoveMovimiento,
        getCategoriasNegocio: () => [{ val: 'negocio_renta', label: 'Renta' }],
        movimientos: [],
        darkMode: false
      }
      return selector(state)
    })
  })

  afterEach(() => {
    jest.clearAllMocks()
  })

  test('renders GastosNegocio component', () => {
    render(<GastosNegocio />)
    expect(screen.getByText('Gastos del Negocio')).toBeInTheDocument()
    expect(screen.getByText('Registrar Gasto')).toBeInTheDocument()
  })

  test('renders form fields', () => {
    render(<GastosNegocio />)
    expect(screen.getByLabelText(/Fecha/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Concepto/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Categoría/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/Monto/i)).toBeInTheDocument()
    expect(screen.getByText('Guardar')).toBeInTheDocument()
  })
})
