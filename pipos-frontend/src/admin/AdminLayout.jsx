import { NavLink, Outlet, Navigate } from 'react-router-dom'
import { FaTachometerAlt, FaBoxOpen, FaTags, FaClipboardList, FaTruck, FaMoneyCheckAlt, FaStore, FaSignOutAlt } from 'react-icons/fa'
import { useAuth } from '../context/AuthContext'
import './AdminLayout.css'

function AdminLayout() {
  const { isAuthenticated, authChecked, logout } = useAuth()

  // Espera la verificación de sesión con el servidor antes de decidir
  if (!authChecked) {
    return <div className="route-loading">Cargando…</div>
  }
  if (!isAuthenticated) {
    return <Navigate to="/admin/login" replace />
  }

  return (
    <div className="admin-layout">
      <aside className="admin-sidebar">
        <div className="admin-logo">Pipo's Admin</div>
        <nav>
          <NavLink to="/admin" end className={({ isActive }) => (isActive ? 'active' : '')}>
            <FaTachometerAlt /> Dashboard
          </NavLink>
          <NavLink to="/admin/productos" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FaBoxOpen /> Productos
          </NavLink>
          <NavLink to="/admin/categorias" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FaTags /> Categorías
          </NavLink>
          <NavLink to="/admin/pedidos" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FaClipboardList /> Pedidos
          </NavLink>
          <NavLink to="/admin/envio" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FaTruck /> Envío
          </NavLink>
          <NavLink to="/admin/pagos" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FaMoneyCheckAlt /> Pagos
          </NavLink>
          <NavLink to="/admin/tienda" className={({ isActive }) => (isActive ? 'active' : '')}>
            <FaStore /> Tienda
          </NavLink>
        </nav>
        <button className="admin-logout" onClick={logout}>
          <FaSignOutAlt /> Cerrar sesión
        </button>
      </aside>

      <main className="admin-content">
        <Outlet />
      </main>
    </div>
  )
}

export default AdminLayout
