-- ============================================================
-- Actualización: pagos manuales (Zelle / transferencia)
-- Ejecutar UNA VEZ en phpMyAdmin sobre la base de datos existente.
-- (Si es una instalación nueva, usa schema.sql que ya incluye esto.)
-- ============================================================

-- 1. Nuevos estados de pago:
--    por_verificar → pedido con pago manual, esperando que el admin
--                    confirme que el dinero llegó.
--    rechazado     → el admin no pudo verificar el pago.
ALTER TABLE pedidos
  MODIFY estado_pago ENUM('pendiente', 'por_verificar', 'pagado', 'fallido', 'reembolsado', 'rechazado')
    NOT NULL DEFAULT 'pendiente';

-- 2. Configuración de métodos de pago (tabla de una sola fila).
--    tarjeta_activa: 0 = la opción tarjeta aparece como "Próximamente".
--    metodos_json:   lista de métodos manuales [{"name":"Zelle","details":"..."}]
CREATE TABLE IF NOT EXISTS configuracion_pagos (
  id TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
  tarjeta_activa TINYINT(1) NOT NULL DEFAULT 0,
  manual_activo TINYINT(1) NOT NULL DEFAULT 1,
  metodos_json TEXT NULL,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_config_pagos_id CHECK (id = 1)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO configuracion_pagos (id, tarjeta_activa, manual_activo, metodos_json)
SELECT 1, 0, 1, '[{"name":"Zelle","details":""}]'
WHERE NOT EXISTS (SELECT 1 FROM configuracion_pagos WHERE id = 1);
