import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Dashboard from '../Dashboard';
import { useStore } from '../../stores/useStore';

jest.mock('../../stores/useStore');

describe('Dashboard', () => {
  const mockMovimientos = [
    { id: '1', fecha: '2026-06-01', concepto: 'Servicio A', monto: 1000, tipo: 'ingreso', categoria: 'negocio_servicios' },
    { id: '2', fecha: '2026-06-02', concepto: 'Gasto B', monto: 400, tipo: 'gasto', categoria: 'negocio_renta' },
  ];
  const mockRemoveMovimiento = jest.fn();

  beforeEach(() => {
    useStore.mockImplementation((selector) => {
      const state = {
        movimientos: mockMovimientos,
        removeMovimiento: mockRemoveMovimiento,
        formatCurrency: (amount) => new Intl.NumberFormat('es-MX', { style: 'currency', currency: 'MXN' }).format(amount),
      };
      return selector(state);
    });
  });

  test('renders Dashboard header and summaries', () => {
    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    expect(screen.getByText('Panel de Control')).toBeInTheDocument();
    expect(screen.getByText(/Balance Total/i)).toBeInTheDocument();
    expect(screen.getByText(/Total Ingresos/i)).toBeInTheDocument();
    expect(screen.getByText(/Total Gastos/i)).toBeInTheDocument();
  });

  test('calculates and displays correct totals', () => {
    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    // Balance: 1000 - 400 = 600
    expect(screen.getByText(/\$600\.00/)).toBeInTheDocument();
    // Ingresos: 1000 - check the summary card
    const ingresosCard = screen.getByText(/Total Ingresos/i).closest('div')
    expect(ingresosCard).toHaveTextContent(/\$1,000\.00/)
    // Gastos: 400 - check the summary card
    const gastosCard = screen.getByText(/Total Gastos/i).closest('div')
    expect(gastosCard).toHaveTextContent(/\$400\.00/)
  });

  test('renders recent movements in the table', () => {
    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    expect(screen.getByText('Servicio A')).toBeInTheDocument();
    expect(screen.getByText('Gasto B')).toBeInTheDocument();
  });

  test('calls removeMovimiento when delete button is clicked', () => {
    render(
      <BrowserRouter>
        <Dashboard />
      </BrowserRouter>
    );

    const deleteButtons = screen.getAllByLabelText('Eliminar registro');
    fireEvent.click(deleteButtons[0]);
    expect(mockRemoveMovimiento).toHaveBeenCalled();
  });
});
