import { useEffect } from 'react'
import { FaBoxOpen, FaClipboardList, FaDollarSign, FaTruck } from 'react-icons/fa'
import { useProducts } from '../context/ProductsContext'
import { useOrders } from '../context/OrdersContext'
import { formatUSD } from '../context/LanguageContext'
import './Dashboard.css'

function Dashboard() {
  const { products } = useProducts()
  const { orders, loadOrders } = useOrders()

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  const totalVentas = orders.reduce((sum, o) => sum + o.total, 0)
  const pedidosPendientes = orders.filter((o) => o.estadoPedido === 'Pendiente').length

  return (
    <div className="dashboard">
      <h1>Resumen del negocio</h1>

      <div className="stats-grid">
        <div className="stat-card">
          <FaBoxOpen className="stat-icon" />
          <div>
            <p className="stat-value">{products.length}</p>
            <p className="stat-label">Productos activos</p>
          </div>
        </div>

        <div className="stat-card">
          <FaClipboardList className="stat-icon" />
          <div>
            <p className="stat-value">{orders.length}</p>
            <p className="stat-label">Pedidos totales</p>
          </div>
        </div>

        <div className="stat-card">
          <FaTruck className="stat-icon" />
          <div>
            <p className="stat-value">{pedidosPendientes}</p>
            <p className="stat-label">Pedidos pendientes</p>
          </div>
        </div>

        <div className="stat-card">
          <FaDollarSign className="stat-icon" />
          <div>
            <p className="stat-value">{formatUSD(totalVentas)}</p>
            <p className="stat-label">Ventas totales</p>
          </div>
        </div>
      </div>
    </div>
  )
}

export default Dashboard
