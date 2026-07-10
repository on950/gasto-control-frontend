import React from 'react'
import { render, screen, fireEvent } from '@testing-library/react'
import GastosVivienda from '../GastosVivienda'
import { useStore } from '../../stores/useStore'

// Mock the store
jest.mock('../../stores/useStore')

const mockMovimientos = [
  {
    id: '1',
    fecha: '2026-06-10',
    concepto: 'Luz',
    categoria: 'vivienda_luz',
    monto: 850,
    tipo: 'gasto'
  }
]

describe('GastosVivienda', () => {
  beforeEach(() => {
    useStore.mockImplementation((selector) => {
      const state = {
        addMovimiento: jest.fn(),
        removeMovimiento: jest.fn(),
        movimientos: mockMovimientos,
        getCategoriasVivienda: () => [
          { val: 'vivienda_renta', label: 'Renta' },
          { val: 'vivienda_luz', label: 'Luz' }
        ],
        darkMode: false
      }
      return selector(state)
    })
  })

  test('renders without crashing', () => {
    render(<GastosVivienda />)
    expect(screen.getByText('Gastos de la Vivienda')).toBeInTheDocument()
  })

test('displays expenses in table', () => {
    render(<GastosVivienda />)
    expect(screen.getByText(/\$850\.00/)).toBeInTheDocument()
  })
})
