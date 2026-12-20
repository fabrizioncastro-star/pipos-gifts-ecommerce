import { useEffect } from 'react'
import { Link } from 'react-router-dom'
import { useOrders } from '../context/OrdersContext'
import { formatUSD } from '../context/LanguageContext'
import './OrderList.css'

function OrderList() {
  const { orders, loadOrders } = useOrders()

  useEffect(() => {
    loadOrders()
  }, [loadOrders])

  return (
    <div className="order-list-page">
      <h1>Pedidos</h1>
      <p className="order-list-note">
        Aparecen los pedidos pagados y los pagos por transferencia pendientes de verificar.
      </p>

      <table className="admin-table">
        <thead>
          <tr>
            <th>N° Pedido</th>
            <th>Cliente</th>
            <th>Fecha</th>
            <th>Entrega</th>
            <th>Total</th>
            <th>Pago</th>
            <th>Estado</th>
            <th></th>
          </tr>
        </thead>
        <tbody>
          {orders.map((o) => (
            <tr key={o.id}>
              <td>#{o.id}</td>
              <td>{o.clienteNombre} {o.clienteApellido}</td>
              <td>{o.fecha}</td>
              <td>{o.tipoEntrega}</td>
              <td>{formatUSD(o.total)}</td>
              <td>
                <span className={`status-badge ${o.estadoPago === 'por_verificar' ? 'verify' : 'paid'}`}>
                  {o.estadoPago === 'por_verificar' ? 'Por verificar' : 'Pagado'}
                </span>
              </td>
              <td>
                <span className={`status-badge ${o.estadoPedido === 'Enviado' ? 'shipped' : 'pending'}`}>
                  {o.estadoPedido}
                </span>
              </td>
              <td>
                <Link to={`/admin/pedidos/${o.id}`} className="view-link">
                  Ver detalle
                </Link>
              </td>
            </tr>
          ))}
          {orders.length === 0 && (
            <tr>
              <td colSpan={8} className="empty-row">
                Todavía no hay pedidos.
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  )
}

export default OrderList
