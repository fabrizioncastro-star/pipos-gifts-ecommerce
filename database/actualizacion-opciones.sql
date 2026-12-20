-- ============================================================
-- ACTUALIZACIÓN: opciones sin costo y dedicatoria en productos.
-- Ejecutar UNA VEZ en phpMyAdmin sobre la base ya existente
-- (tu_base → pestaña SQL → pegar y ejecutar).
-- Si estás creando la base desde cero, NO necesitas este archivo:
-- schema.sql ya incluye estas columnas.
-- ============================================================

ALTER TABLE productos
  ADD COLUMN opciones_json TEXT NULL AFTER tiene_extras,
  ADD COLUMN dedicatoria_max SMALLINT UNSIGNED NULL AFTER opciones_json;

ALTER TABLE pedido_items
  ADD COLUMN opciones_texto TEXT NULL AFTER subtotal,
  ADD COLUMN dedicatoria TEXT NULL AFTER opciones_texto;
