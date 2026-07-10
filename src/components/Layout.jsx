import { useState, useEffect } from 'react'
import { Outlet, NavLink, useNavigate } from 'react-router-dom'
import { useStore } from '../stores/useStore'
import { useAuth } from '../context/AuthProvider'
import toast from 'react-hot-toast'

const navItems = [
  { to: '/', label: 'Dashboard', icon: '🏠', end: true },
  { to: '/gastos-negocio', label: 'Gastos Negocio', icon: '💼' },
  { to: '/gastos-vivienda', label: 'Gastos Vivienda', icon: '🏠' },
  { to: '/ingresos', label: 'Ingresos', icon: '💰' },
]

function Layout() {
  const sidebarOpen = useStore((state) => state.sidebarOpen)
  const darkMode = useStore((state) => state.darkMode)
  const toggleSidebar = useStore((state) => state.toggleSidebar)
  const toggleDarkMode = useStore((state) => state.toggleDarkMode)
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)
  const { user, signOut } = useAuth()
  const navigate = useNavigate()

  useEffect(() => {
    document.documentElement.classList.toggle('dark', darkMode)
  }, [darkMode])

  const handleSignOut = async () => {
    const { error } = await signOut()
    if (error) {
      toast.error(error.message)
    } else {
      toast.success('Sesión cerrada')
      navigate('/login')
    }
  }

  const getActiveClass = (isActive) =>
    `flex items-center py-2.5 rounded-md transition duration-200 ${
      isActive ? 'bg-teal-700 font-bold' : 'hover:bg-teal-600'
    } ${sidebarOpen ? 'px-4' : 'justify-center px-2'}`

  return (
    <div className={`min-h-screen flex flex-col md:flex-row ${darkMode ? 'bg-gray-900 text-gray-100' : 'bg-gray-50 text-gray-800'}`}>
      {/* Mobile Header */}
      <div className="md:hidden flex items-center justify-between p-4 bg-teal-800 text-white">
        <h1 className="text-xl font-extrabold tracking-wider">GASTO<span className="text-teal-200">CONTROL</span></h1>
        <button onClick={() => setMobileMenuOpen(!mobileMenuOpen)} className="p-2 rounded-md bg-teal-700 hover:bg-teal-600">☰</button>
      </div>

      {/* Mobile Menu Overlay */}
      {mobileMenuOpen && (
        <div className="md:hidden fixed inset-0 z-50 bg-teal-900 text-white p-4 flex flex-col">
          <div className="flex justify-between items-center mb-6">
            <h1 className="text-xl font-extrabold tracking-wider">GASTO<span className="text-teal-200">CONTROL</span></h1>
            <button onClick={() => setMobileMenuOpen(false)} className="text-2xl">×</button>
          </div>
          <nav className="flex flex-col gap-2">
            {navItems.map((item) => (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className="flex items-center gap-3 py-3 px-4 rounded-md hover:bg-teal-700 text-lg"
              >
                <span className="text-xl">{item.icon}</span> {item.label}
              </NavLink>
            ))}
            <button
              onClick={handleSignOut}
              className="flex items-center gap-3 py-3 px-4 rounded-md hover:bg-teal-700 text-lg text-red-300"
            >
              <span className="text-xl">🚪</span> Cerrar Sesión
            </button>
          </nav>
        </div>
      )}

      {/* Sidebar (Desktop) */}
      <aside
        className={`
          bg-teal-800 text-white transition-all duration-300 ease-in-out overflow-hidden shadow-lg
          ${sidebarOpen ? 'w-64 p-6' : 'w-0 p-0 md:w-20 md:p-4'}
          hidden md:flex flex-col
        `}
      >
        <div className={`mb-10 transition-opacity ${sidebarOpen ? 'opacity-100' : 'opacity-0 hidden'}`}>
          <h1 className="text-2xl font-extrabold tracking-wider">GASTO<span className="text-teal-200">CONTROL</span></h1>
          <p className="text-teal-200 text-sm mt-1">Peluquería & Vivienda</p>
        </div>

        <nav className="flex flex-col gap-2 flex-1">
          {navItems.map((item) => (
            <NavLink to={item.to} key={item.to} end={item.end} className={({ isActive }) => getActiveClass(isActive)}>
              <span className={`text-xl ${sidebarOpen ? 'mr-3' : ''}`}>{item.icon}</span>
              {sidebarOpen && <span>{item.label}</span>}
            </NavLink>
          ))}
        </nav>

        <div className="mt-auto pt-6 border-t border-teal-700 flex flex-col gap-2">
          {sidebarOpen && user && (
            <div className="px-4 py-2 text-xs text-teal-200 truncate" title={user.email}>
              {user.email}
            </div>
          )}
          <button
            onClick={toggleDarkMode}
            className={`flex items-center gap-2 py-2 rounded-md hover:bg-teal-700 transition text-sm ${sidebarOpen ? 'px-4' : 'justify-center px-2'}`}
          >
            <span className="text-xl">{darkMode ? '☀️' : '🌙'}</span>
            {sidebarOpen && (darkMode ? 'Modo Claro' : 'Modo Oscuro')}
          </button>
          <button
            onClick={toggleSidebar}
            className={`flex items-center gap-2 py-2 rounded-md hover:bg-teal-700 transition text-sm ${sidebarOpen ? 'px-4' : 'justify-center px-2'}`}
          >
            <span className="text-xl">{sidebarOpen ? '←' : '→'}</span>
            {sidebarOpen && <span>Colapsar</span>}
          </button>
          <button
            onClick={handleSignOut}
            className={`flex items-center gap-2 py-2 rounded-md hover:bg-red-900/50 transition text-sm text-red-300 ${sidebarOpen ? 'px-4' : 'justify-center px-2'}`}
          >
            <span className="text-xl">🚪</span>
            {sidebarOpen && <span>Cerrar Sesión</span>}
          </button>
        </div>
      </aside>

      {/* Main content */}
      <main className="flex-1 p-6 md:p-10 overflow-y-auto">
        <Outlet />
      </main>
    </div>
  )
}

export default Layout