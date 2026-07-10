import React from 'react';
import { render, screen, fireEvent } from '@testing-library/react';
import { BrowserRouter } from 'react-router-dom';
import Layout from '../Layout';
import { useStore } from '../../stores/useStore';

jest.mock('../../stores/useStore');

describe('Layout', () => {
  const mockToggleSidebar = jest.fn();
  const mockToggleDarkMode = jest.fn();

  beforeEach(() => {
    useStore.mockImplementation((selector) => {
      const state = {
        sidebarOpen: true,
        darkMode: false,
        toggleSidebar: mockToggleSidebar,
        toggleDarkMode: mockToggleDarkMode,
      };
      return selector(state);
    });
  });

  afterEach(() => {
    jest.clearAllMocks();
  });

  test('renders navigation links', () => {
    render(
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    );
    
    expect(screen.getByText('Dashboard')).toBeInTheDocument();
    expect(screen.getByText('Gastos Negocio')).toBeInTheDocument();
    expect(screen.getByText('Gastos Vivienda')).toBeInTheDocument();
    expect(screen.getByText('Ingresos')).toBeInTheDocument();
  });

  test('toggles dark mode when button is clicked', () => {
    render(
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    );
    
    const darkModeButton = screen.getByText(/Modo Oscuro/i);
    fireEvent.click(darkModeButton);
    expect(mockToggleDarkMode).toHaveBeenCalled();
  });

  test('toggles sidebar when button is clicked', () => {
    render(
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    );
    
    const sidebarButton = screen.getByText(/Colapsar/i);
    fireEvent.click(sidebarButton);
    expect(mockToggleSidebar).toHaveBeenCalled();
  });

  test('renders mobile menu toggle on small screens', () => {
    render(
      <BrowserRouter>
        <Layout />
      </BrowserRouter>
    );
    
    const menuButton = screen.getByText('☰');
    expect(menuButton).toBeInTheDocument();
  });
});
