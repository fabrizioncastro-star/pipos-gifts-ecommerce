-- ============================================================
-- ACTUALIZACIÓN CONSOLIDADA — ejecutar UNA VEZ en phpMyAdmin
-- (base tu_base → pestaña SQL → pegar todo → Continuar).
--
-- Incluye TODO lo pendiente hasta ahora:
--   1) Opciones sin costo (color, diseño) y dedicatoria con límite
--      de palabras, por producto.
--   2) Sales tax fijo (%) editable desde el panel, y los campos que
--      usa la integración de Stripe Checkout.
--
-- Si vas a crear la base desde cero (no es tu caso), no uses este
-- archivo: database/schema.sql ya incluye todo esto de una vez.
-- ============================================================

-- 1) Opciones sin costo + dedicatoria -------------------------

ALTER TABLE productos
  ADD COLUMN opciones_json TEXT NULL AFTER tiene_extras,
  ADD COLUMN dedicatoria_max SMALLINT UNSIGNED NULL AFTER opciones_json;

ALTER TABLE pedido_items
  ADD COLUMN opciones_texto TEXT NULL AFTER subtotal,
  ADD COLUMN dedicatoria TEXT NULL AFTER opciones_texto;

-- 2) Sales tax + Stripe Checkout --------------------------------

ALTER TABLE configuracion_envio
  ADD COLUMN impuesto_pct DECIMAL(5,2) NULL AFTER costo_por_milla;

ALTER TABLE pedidos
  ADD COLUMN impuesto DECIMAL(10,2) NOT NULL DEFAULT 0.00 AFTER subtotal,
  ADD COLUMN stripe_checkout_session_id VARCHAR(120) NULL UNIQUE AFTER metodo_pago;
-- Nota: MySQL permite múltiples NULL en una columna UNIQUE, así que
-- stripe_payment_intent_id (ya existente) no necesita tocarse.
