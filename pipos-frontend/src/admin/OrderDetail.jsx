import { useEffect, useState } from 'react'
import { useParams, Link, useNavigate } from 'react-router-dom'
import { FaTruck, FaPhoneAlt, FaEnvelope, FaMapMarkerAlt, FaStore, FaCheck, FaTimes, FaMoneyCheckAlt, FaWhatsapp } from 'react-icons/fa'
import { useOrders } from '../context/OrdersContext'
import { useToast } from '../context/ToastContext'
import { formatUSD } from '../context/LanguageContext'
import ConfirmModal from '../components/ConfirmModal'
import './OrderDetail.css'

function OrderDetail() {
  const { id } = useParams()
  const navigate = useNavigate()
  const { orders, loadOrders, markAsShipped, confirmPayment, rejectPayment } = useOrders()
  const { showToast } = useToast()
  const [showReject, setShowReject] = useState(false)
  const order = orders.find((o) => o.id === Number(id))

  useEffect(() => {
    if (orders.length === 0) loadOrders()
  }, [orders.length, loadOrders])

  async function handleConfirmPayment() {
    const ok = await confirmPayment(order.id)
    if (ok) showToast(`Pago del pedido #${order.id} confirmado.`, 'success')
  }

  async function handleRejectPayment() {
    setShowReject(false)
    const ok = await rejectPayment(order.id)
    if (ok) {
      showToast(`Pedido #${order.id} rechazado.`, 'success')
      navigate('/admin/pedidos')
    }
  }

  // Chat de WhatsApp con el CLIENTE, con el mensaje ya escrito según el
  // estado del pago. Si el teléfono no trae código de país, asume EE.UU.
  function whatsappCliente() {
    let tel = (order.clienteTelefono || '').replace(/\D/g, '')
    if (tel.length === 10) tel = '1' + tel
    const total = formatUSD(order.total)
    const metodo = order.metodoManual || 'transferencia'
    const msg =
      order.estadoPago === 'por_verificar'
        ? `Hola ${order.clienteNombre}, te escribimos de Pipo's Flowers & Gifts. Tu pedido #${order.id} está reservado — nos falta recibir tu pago de ${total} por ${metodo} para confirmarlo. Cuando lo hagas, envíanos el comprobante por aquí.`
        : `Hola ${order.clienteNombre}, te escribimos de Pipo's Flowers & Gifts. Tu pago de ${total} fue confirmado y tu pedido #${order.id} ya está en preparación. Te avisaremos para coordinar la entrega.`
    return `https://wa.me/${tel}?text=${encodeURIComponent(msg)}`
  }

  if (!order) {
    return (
      <div className="order-detail-page">
        <p>Pedido no encontrado.</p>
        <Link to="/admin/pedidos">Volver a pedidos</Link>
      </div>
    )
  }

  return (
    <div className="order-detail-page">
      <Link to="/admin/pedidos" className="back-link">← Volver a pedidos</Link>

      <div className="order-detail-card">
        <div className="order-detail-header">
          <h1>Pedido #{order.id}</h1>
          <span className={`status-badge ${order.estadoPago === 'por_verificar' ? 'verify' : 'paid'}`}>
            {order.estadoPago === 'por_verificar' ? 'Pago por verificar' : 'Pagado'}
          </span>
          <span className={`status-badge ${order.estadoPedido === 'Enviado' ? 'shipped' : 'pending'}`}>
            {order.estadoPedido}
          </span>
        </div>

        {order.estadoPago === 'por_verificar' && (
          <div className="verify-payment-box">
            <p>
              <FaMoneyCheckAlt className="inline-icon" /> Este pedido fue hecho con
              <strong> pago por {order.metodoManual || 'transferencia'}</strong>. Verifica que
              recibiste <strong>{formatUSD(order.total)}</strong> de {order.clienteNombre} {order.clienteApellido} y
              confírmalo aquí. No prepares el pedido solo con la captura del cliente.
            </p>
            <div className="verify-payment-actions">
              <button className="btn-confirm-payment" onClick={handleConfirmPayment}>
                <FaCheck /> Confirmar pago recibido
              </button>
              <button className="btn-reject-payment" onClick={() => setShowReject(true)}>
                <FaTimes /> Rechazar pedido
              </button>
            </div>
          </div>
        )}

        <section className="order-section">
          <h3>Cliente</h3>
          <div className="order-detail-info">
            <p><strong>Nombre:</strong> {order.clienteNombre} {order.clienteApellido}</p>
            <p><FaPhoneAlt className="inline-icon" /> {order.clienteTelefono}</p>
            <p><FaEnvelope className="inline-icon" /> {order.clienteEmail}</p>
            <a
              className="btn-whatsapp-cliente"
              href={whatsappCliente()}
              target="_blank"
              rel="noopener noreferrer"
            >
              <FaWhatsapp />
              {order.estadoPago === 'por_verificar'
                ? 'Recordar pago por WhatsApp'
                : 'Avisar confirmación por WhatsApp'}
            </a>
          </div>
        </section>

        <section className="order-section">
          <h3>Entrega</h3>
          <div className="order-detail-info">
            <p>
              {order.tipoEntrega === 'Delivery' ? <FaMapMarkerAlt className="inline-icon" /> : <FaStore className="inline-icon" />}
              {' '}{order.tipoEntrega}
            </p>
            {order.direccion && <p>{order.direccion}</p>}
            <p><strong>Fecha del pedido:</strong> {order.fecha}</p>
          </div>
        </section>

        <section className="order-section">
          <h3>Productos</h3>
          <table className="admin-table">
            <thead>
              <tr>
                <th>Producto</th>
                <th>Cantidad</th>
                <th>Precio</th>
              </tr>
            </thead>
            <tbody>
              {order.items.map((item, i) => {
                const extrasTotal = (item.extras || []).reduce((sum, e) => sum + e.price * e.qty, 0)
                return (
                  <tr key={i}>
                    <td>
                      {item.name}
                      {(item.extras?.length > 0 || item.options?.length > 0 || item.dedication) && (
                        <ul className="order-item-extras">
                          {item.extras?.map((extra) => (
                            <li key={`e${extra.id}`}>+ {extra.name} x{extra.qty}</li>
                          ))}
                          {item.options?.map((op, j) => (
                            <li key={`o${j}`}>{op}</li>
                          ))}
                          {item.dedication && (
                            <li className="order-item-dedication">Dedicatoria: “{item.dedication}”</li>
                          )}
                        </ul>
                      )}
                    </td>
                    <td>{item.qty}</td>
                    <td>{formatUSD(item.price * item.qty + extrasTotal)}</td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </section>

        <div className="order-detail-totals">
          <div className="order-detail-row">
            <span>Subtotal</span>
            <span>{formatUSD(order.subtotal)}</span>
          </div>
          <div className="order-detail-row">
            <span>Envío</span>
            <span>{formatUSD(order.costoEnvio)}</span>
          </div>
          {order.impuesto > 0 && (
            <div className="order-detail-row">
              <span>Impuesto</span>
              <span>{formatUSD(order.impuesto)}</span>
            </div>
          )}
          {order.comision > 0 && (
            <div className="order-detail-row">
              <span>Comisión {order.metodoManual || ''}</span>
              <span>{formatUSD(order.comision)}</span>
            </div>
          )}
          <div className="order-detail-total">
            <span>Total</span>
            <span>{formatUSD(order.total)}</span>
          </div>
        </div>

        {order.estadoPedido !== 'Enviado' && order.estadoPago !== 'por_verificar' && (
          <button className="btn-primary" onClick={() => markAsShipped(order.id)}>
            <FaTruck /> Marcar como enviado
          </button>
        )}
      </div>

      <ConfirmModal
        open={showReject}
        title="Rechazar pedido"
        message={`¿Rechazar el pedido #${order.id}? Úsalo solo si no recibiste el pago. El pedido se cancela y desaparece de la lista.`}
        onConfirm={handleRejectPayment}
        onCancel={() => setShowReject(false)}
      />
    </div>
  )
}

export default OrderDetail
