import React from 'react';
import { render, screen, fireEvent, waitFor } from '@testing-library/react';
import GastoForm from '../GastoForm';

describe('GastoForm', () => {
  const mockCategorias = [
    { val: 'cat1', label: 'Categoría 1' },
    { val: 'cat2', label: 'Categoría 2' },
  ];
  const mockOnSuccess = jest.fn();

  beforeEach(() => {
    mockOnSuccess.mockClear();
  });

  test('renders all form fields', () => {
    render(<GastoForm categorias={mockCategorias} tipo="gasto" onSuccess={mockOnSuccess} />);
    
    expect(screen.getByLabelText(/Fecha/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Concepto/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Categoría/i)).toBeInTheDocument();
    expect(screen.getByLabelText(/Monto/i)).toBeInTheDocument();
    expect(screen.getByText('Guardar')).toBeInTheDocument();
  });

  test('shows validation errors for empty fields', async () => {
    render(<GastoForm categorias={mockCategorias} tipo="gasto" onSuccess={mockOnSuccess} />);
    
    fireEvent.click(screen.getByText('Guardar'));

    expect(await screen.findByText(/La fecha es requerida/i)).toBeInTheDocument();
    expect(await screen.findByText(/El concepto es requerido/i)).toBeInTheDocument();
    expect(await screen.findByText(/Debe ser un n/)).toBeInTheDocument();
  });

  test('calls onSuccess with correct data on valid submission', async () => {
    render(<GastoForm categorias={mockCategorias} tipo="gasto" onSuccess={mockOnSuccess} />);
    
    fireEvent.change(screen.getByLabelText(/Fecha/i), { target: { value: '2026-06-20' } });
    fireEvent.change(screen.getByLabelText(/Concepto/i), { target: { value: 'Compra de suministros' } });
    fireEvent.change(screen.getByLabelText(/Categoría/i), { target: { value: 'cat2' } });
    fireEvent.change(screen.getByLabelText(/Monto/i), { target: { value: '1200.50' } });
    
    fireEvent.click(screen.getByText('Guardar'));

    await waitFor(() => {
      expect(mockOnSuccess).toHaveBeenCalledWith({
        fecha: '2026-06-20',
        concepto: 'Compra de suministros',
        categoria: 'cat2',
        monto: 1200.50,
        tipo: 'gasto',
      });
    });
  });

  test('validates minimum length for concepto', async () => {
    render(<GastoForm categorias={mockCategorias} tipo="gasto" onSuccess={mockOnSuccess} />);
    
    fireEvent.change(screen.getByLabelText(/Concepto/i), { target: { value: 'ab' } });
    fireEvent.click(screen.getByText('Guardar'));

    expect(await screen.findByText(/Mínimo 3 caracteres/i)).toBeInTheDocument();
  });
});
