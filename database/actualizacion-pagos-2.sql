-- ============================================================
-- Actualización 2 de pagos: comisión por método de pago manual
-- Ejecutar UNA VEZ en phpMyAdmin, DESPUÉS de actualizacion-pagos.sql.
-- ============================================================

-- metodo_manual: nombre del método elegido por el cliente (Zelle,
--                PayPal, Western Union…), congelado en el pedido.
-- comision:      monto de la comisión cobrada por ese método (USD),
--                calculado en el servidor con el % configurado.
ALTER TABLE pedidos
  ADD COLUMN IF NOT EXISTS metodo_manual VARCHAR(50) NULL AFTER metodo_pago,
  ADD COLUMN IF NOT EXISTS comision DECIMAL(10,2) NOT NULL DEFAULT 0.00 AFTER impuesto;
