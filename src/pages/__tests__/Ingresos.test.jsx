import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import Ingresos from '../Ingresos';
import { useStore } from '../../stores/useStore';

jest.mock('../../stores/useStore');

describe('Ingresos', () => {
  const mockAddMovimiento = jest.fn();
  const mockRemoveMovimiento = jest.fn();
  const mockMovimientos = [
    { id: '1', fecha: '2026-06-10', concepto: 'Corte Hombre', monto: 200, tipo: 'ingreso', categoria: 'negocio_servicios' },
  ];

  beforeEach(() => {
    useStore.mockImplementation((selector) => {
      const state = {
        addMovimiento: mockAddMovimiento,
        removeMovimiento: mockRemoveMovimiento,
        movimientos: mockMovimientos,
        getCategoriasIngresos: () => [
          { val: 'negocio_servicios', label: 'Servicios (Corte, Peinado, etc.)' },
          { val: 'negocio_ventas', label: 'Venta de Productos' },
          { val: 'negocio_otros_ing', label: 'Otros Ingresos' }
        ],
        darkMode: false,
        formatCurrency: (amount) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount),
      };
      return selector(state);
    });
    mockAddMovimiento.mockClear();
    mockRemoveMovimiento.mockClear();
  });

  test('renders Ingresos page', () => {
    render(<Ingresos />);
    expect(screen.getByText('Ingresos del Negocio')).toBeInTheDocument();
    expect(screen.getByText('Registrar Ingreso')).toBeInTheDocument();
  });

  test('shows validation errors for empty fields', async () => {
    render(<Ingresos />);
    fireEvent.click(screen.getByText('Guardar'));
    expect(await screen.findByText(/La fecha es requerida/i)).toBeInTheDocument();
    expect(await screen.findByText(/El concepto es requerido/i)).toBeInTheDocument();
    expect(await screen.findByText(/Debe ser un n/)).toBeInTheDocument();
  });

  test('shows error for non-positive amount', async () => {
    render(<Ingresos />);
    fireEvent.change(screen.getByLabelText(/Fecha/i), { target: { value: '2026-06-20' } });
    fireEvent.change(screen.getByLabelText(/Concepto/i), { target: { value: 'Prueba' } });
    fireEvent.change(screen.getByLabelText(/Monto/i), { target: { value: '0' } });
    fireEvent.click(screen.getByText('Guardar'));
    expect(await screen.findByText(/Debe ser mayor a 0/i)).toBeInTheDocument();
  });

  test('calls addMovimiento on successful submission', async () => {
    render(<Ingresos />);
    fireEvent.change(screen.getByLabelText(/Fecha/i), { target: { value: '2026-06-20' } });
    fireEvent.change(screen.getByLabelText(/Concepto/i), { target: { value: 'Corte Especial' } });
    fireEvent.change(screen.getByLabelText(/Categoría/i), { target: { value: 'negocio_servicios' } });
    fireEvent.change(screen.getByLabelText(/Monto/i), { target: { value: '500' } });
    fireEvent.click(screen.getByText('Guardar'));

    await waitFor(() => {
      expect(mockAddMovimiento).toHaveBeenCalledWith({
        fecha: '2026-06-20',
        concepto: 'Corte Especial',
        categoria: 'negocio_servicios',
        monto: 500,
        tipo: 'ingreso',
      });
    });
  });

  test('displays history of incomes', () => {
    render(<Ingresos />);
    expect(screen.getByText('Corte Hombre')).toBeInTheDocument();
    expect(screen.getByText(/\$200\.00/)).toBeInTheDocument();
  });

  test('calls removeMovimiento when delete is clicked', () => {
    render(<Ingresos />);
    const deleteBtn = screen.getByTitle('Eliminar');
    fireEvent.click(deleteBtn);
    expect(mockRemoveMovimiento).toHaveBeenCalledWith('1');
  });
});
