import React from 'react'
import { render, screen, fireEvent, waitFor } from '@testing-library/react'
import GastoForm from '../src/components/GastoForm'

const mockCategorias = [
  { val: 'negocio_renta', label: 'Renta Local' },
  { val: 'negocio_material', label: 'Material' },
]

const mockOnSuccess = jest.fn()

describe('GastoForm', () => {
  beforeEach(() => {
    jest.clearAllMocks()
  })

  it('renders all form fields', () => {
    render(<GastoForm categorias={mockCategorias} tipo="gasto" onSuccess={mockOnSuccess} />)

    expect(screen.getByLabelText(/fecha/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/concepto/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/categoría/i)).toBeInTheDocument()
    expect(screen.getByLabelText(/monto/i)).toBeInTheDocument()
    expect(screen.getByRole('button', { name: /guardar/i })).toBeInTheDocument()
  })

  it('renders correct categorias in select', () => {
    render(<GastoForm categorias={mockCategorias} tipo="gasto" onSuccess={mockOnSuccess} />)

    const select = screen.getByLabelText(/categoría/i)
    expect(select).toHaveValue('negocio_renta')

    const options = screen.getAllByRole('option')
    expect(options).toHaveLength(2)
    expect(options[0]).toHaveTextContent('Renta Local')
    expect(options[1]).toHaveTextContent('Material')
  })

  it('shows validation error when submitting empty form', async () => {
    render(<GastoForm categorias={mockCategorias} tipo="gasto" onSuccess={mockOnSuccess} />)

    const submitButton = screen.getByRole('button', { name: /guardar/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getAllByRole('alert').length).toBeGreaterThan(0)
    })
  })

  it('calls onSuccess with correct data when form is valid', async () => {
    render(<GastoForm categorias={mockCategorias} tipo="gasto" onSuccess={mockOnSuccess} />)

    fireEvent.change(screen.getByLabelText(/fecha/i), { target: { value: '2026-06-15' } })
    fireEvent.change(screen.getByLabelText(/concepto/i), { target: { value: 'Pago de renta' } })
    fireEvent.change(screen.getByLabelText(/categoría/i), { target: { value: 'negocio_renta' } })
    fireEvent.change(screen.getByLabelText(/monto/i), { target: { value: '8500' } })

    const submitButton = screen.getByRole('button', { name: /guardar/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(mockOnSuccess).toHaveBeenCalledWith(
        expect.objectContaining({
          fecha: '2026-06-15',
          concepto: 'Pago de renta',
          categoria: 'negocio_renta',
          tipo: 'gasto',
          monto: 8500,
        })
      )
    })
  })

  it('resets form after successful submission', async () => {
    render(<GastoForm categorias={mockCategorias} tipo="gasto" onSuccess={mockOnSuccess} />)

    fireEvent.change(screen.getByLabelText(/concepto/i), { target: { value: 'Pago de renta' } })
    fireEvent.change(screen.getByLabelText(/monto/i), { target: { value: '8500' } })
    fireEvent.change(screen.getByLabelText(/fecha/i), { target: { value: '2026-06-15' } })

    const submitButton = screen.getByRole('button', { name: /guardar/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByLabelText(/concepto/i)).toHaveValue('')
    })
  })

  it('shows error for monto less than or equal to 0', async () => {
    render(<GastoForm categorias={mockCategorias} tipo="gasto" onSuccess={mockOnSuccess} />)

    fireEvent.change(screen.getByLabelText(/fecha/i), { target: { value: '2026-06-15' } })
    fireEvent.change(screen.getByLabelText(/concepto/i), { target: { value: 'Test' } })
    fireEvent.change(screen.getByLabelText(/monto/i), { target: { value: '-100' } })

    const submitButton = screen.getByRole('button', { name: /guardar/i })
    fireEvent.click(submitButton)

    await waitFor(() => {
      expect(screen.getByText(/debe ser mayor a 0/i)).toBeInTheDocument()
    })
  })
})