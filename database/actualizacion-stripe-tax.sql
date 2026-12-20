-- ============================================================
-- ACTUALIZACIÓN: sales tax + campos de Stripe Checkout.
-- Ejecutar UNA VEZ en phpMyAdmin sobre la base ya existente
-- (pestaña SQL → pegar → ejecutar). Si creas la base desde cero,
-- no hace falta: schema.sql ya incluye todo esto.
-- ============================================================

ALTER TABLE configuracion_envio
  ADD COLUMN impuesto_pct DECIMAL(5,2) NULL AFTER costo_por_milla;

ALTER TABLE pedidos
  ADD COLUMN impuesto DECIMAL(10,2) NOT NULL DEFAULT 0.00 AFTER subtotal,
  ADD COLUMN stripe_checkout_session_id VARCHAR(120) NULL UNIQUE AFTER metodo_pago;
-- Nota: MySQL permite múltiples NULL en una columna UNIQUE, así que
-- stripe_payment_intent_id (ya existente) no necesita tocarse.
