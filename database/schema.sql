-- ============================================================
-- Pipo's Flowers & Gifts — Esquema de base de datos (MySQL)
-- Para usar en Hostinger (phpMyAdmin / hPanel)
-- ============================================================

-- Ajusta el nombre de la base de datos al que te dé Hostinger
-- (Hostinger genera nombres como u123456789_floreria)
-- CREATE DATABASE IF NOT EXISTS u123456789_floreria
--   CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
-- USE u123456789_floreria;

-- ------------------------------------------------------------
-- 1. Administradores del panel (CUS-01, CUS-02)
-- ------------------------------------------------------------
CREATE TABLE admin_usuarios (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  usuario VARCHAR(50) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL, -- se guarda con password_hash() de PHP (bcrypt), nunca texto plano
  nombre_completo VARCHAR(120) NOT NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1,
  ultimo_login DATETIME NULL,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 2a. Categorías de productos
--     Una categoría puede tener muchos productos; cada producto
--     pertenece a una sola categoría (o ninguna).
-- ------------------------------------------------------------
CREATE TABLE categorias (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  nombre VARCHAR(100) NOT NULL UNIQUE,
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 2. Productos (CUS-04 a CUS-08)
--    descuento_pct: descuento opcional en porcentaje (1-90). El precio
--    final SIEMPRE se recalcula en el servidor: precio * (1 - pct/100).
-- ------------------------------------------------------------
CREATE TABLE productos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  categoria_id INT UNSIGNED NULL, -- NULL = sin categoría asignada
  nombre VARCHAR(150) NOT NULL,
  descripcion TEXT,
  precio DECIMAL(10,2) NOT NULL CHECK (precio >= 0),
  descuento_pct TINYINT UNSIGNED NULL CHECK (descuento_pct BETWEEN 1 AND 90),
  es_combo TINYINT(1) NOT NULL DEFAULT 0, -- true = se muestra como promoción grande en el inicio
  tiene_extras TINYINT(1) NOT NULL DEFAULT 0, -- true = el cliente puede añadir extras a este producto
  -- Opciones sin costo (ej. Color: rojo/rosado, Diseño: A/B). Se guarda
  -- como JSON [{"name":"Color","choices":["Rojo","Rosado"]}] porque
  -- siempre se lee completo, nunca se consulta por valor individual.
  opciones_json TEXT NULL,
  -- Si no es NULL, el cliente puede escribir una dedicatoria de hasta
  -- este número de palabras.
  dedicatoria_max SMALLINT UNSIGNED NULL,
  activo TINYINT(1) NOT NULL DEFAULT 1, -- permite "ocultar" sin borrar
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  CONSTRAINT fk_productos_categoria
    FOREIGN KEY (categoria_id) REFERENCES categorias(id) ON DELETE SET NULL,

  INDEX idx_productos_nombre (nombre),
  INDEX idx_productos_activo (activo),
  INDEX idx_productos_combo (es_combo),
  INDEX idx_productos_categoria (categoria_id)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 2b. Imágenes de producto — un producto puede tener varias fotos.
--     orden = 0 es la imagen principal (la que sale en el catálogo).
-- ------------------------------------------------------------
CREATE TABLE producto_imagenes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  producto_id INT UNSIGNED NOT NULL,
  imagen_url VARCHAR(255) NOT NULL, -- ruta relativa, ej: uploads/productos/ramo-1-a.webp
  orden TINYINT UNSIGNED NOT NULL DEFAULT 0,

  CONSTRAINT fk_producto_imagenes_producto
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,

  INDEX idx_producto_imagenes (producto_id, orden)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 2c. Extras — pertenecen a UN producto (nombre, precio e imágenes
--     opcionales). Ya no son un catálogo compartido.
-- ------------------------------------------------------------
CREATE TABLE producto_extras (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  producto_id INT UNSIGNED NOT NULL,
  nombre VARCHAR(100) NOT NULL,
  precio DECIMAL(10,2) NOT NULL CHECK (precio >= 0),
  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,

  CONSTRAINT fk_producto_extras_producto
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE CASCADE,

  INDEX idx_producto_extras (producto_id)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- Imágenes opcionales de cada extra (una o varias)
CREATE TABLE extra_imagenes (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  extra_id INT UNSIGNED NOT NULL,
  imagen_url VARCHAR(255) NOT NULL,
  orden TINYINT UNSIGNED NOT NULL DEFAULT 0,

  CONSTRAINT fk_extra_imagenes_extra
    FOREIGN KEY (extra_id) REFERENCES producto_extras(id) ON DELETE CASCADE,

  INDEX idx_extra_imagenes (extra_id, orden)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 3. Configuración de envío — editable desde el panel admin
--    Tabla de una sola fila (id siempre = 1)
-- ------------------------------------------------------------
CREATE TABLE configuracion_envio (
  id TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
  tarifa_base DECIMAL(10,2) NOT NULL DEFAULT 10.00,
  costo_por_milla DECIMAL(10,2) NOT NULL DEFAULT 5.00,
  -- Sales tax fijo (%), ej. 10.25 para Chicago. NULL = sin impuesto.
  -- Se aplica sobre (subtotal + envío), como exige Illinois para delivery.
  impuesto_pct DECIMAL(5,2) NULL,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_config_id CHECK (id = 1) -- fuerza que solo exista una fila
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO configuracion_envio (id, tarifa_base, costo_por_milla, impuesto_pct)
VALUES (1, 10.00, 5.00, NULL);

-- ------------------------------------------------------------
-- 3b. Datos de la tienda — editables desde el panel admin
--     (dirección, contacto, redes, horario). Tabla de una sola fila.
--     lat/lng son el punto de origen para calcular distancia de envío.
-- ------------------------------------------------------------
CREATE TABLE configuracion_tienda (
  id TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
  nombre_negocio VARCHAR(150) NOT NULL DEFAULT 'Pipo''s Flowers & Gifts',
  direccion VARCHAR(255) NOT NULL,
  telefono VARCHAR(30) NOT NULL,
  email VARCHAR(150) NOT NULL,
  instagram_url VARCHAR(255) NULL,
  facebook_url VARCHAR(255) NULL,
  tiktok_url VARCHAR(255) NULL,
  horario_texto VARCHAR(150) NOT NULL DEFAULT 'Abierto 24 horas',
  lat DECIMAL(10,7) NOT NULL, -- coordenadas para calcular distancia de envío
  lng DECIMAL(10,7) NOT NULL,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_config_tienda_id CHECK (id = 1)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO configuracion_tienda
  (id, nombre_negocio, direccion, telefono, email, instagram_url, horario_texto, lat, lng)
VALUES (
  1,
  'Pipo''s Flowers & Gifts',
  '123 Example St, Chicago, IL 60601',
  '+1 (555) 555-0100',
  'tienda@example.com',
  'https://www.instagram.com/tu-tienda',
  'Abierto 24 horas',
  41.8781000,
  -87.6298000
);

-- ------------------------------------------------------------
-- 3c. Configuración de métodos de pago — editable desde el panel.
--     tarjeta_activa: 0 = la opción tarjeta sale como "Próximamente".
--     metodos_json: métodos manuales, cada uno con comisión opcional en %
--       [{"name":"Zelle","details":"...","feePercent":0},
--        {"name":"PayPal","details":"...","feePercent":4}]
-- ------------------------------------------------------------
CREATE TABLE configuracion_pagos (
  id TINYINT UNSIGNED PRIMARY KEY DEFAULT 1,
  tarjeta_activa TINYINT(1) NOT NULL DEFAULT 0,
  manual_activo TINYINT(1) NOT NULL DEFAULT 1,
  metodos_json TEXT NULL,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  CONSTRAINT chk_config_pagos_id CHECK (id = 1)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

INSERT INTO configuracion_pagos (id, tarjeta_activa, manual_activo, metodos_json)
VALUES (1, 0, 1, '[{"name":"Zelle","details":""}]');

-- ------------------------------------------------------------
-- 4. Pedidos (CUS-09, CUS-10, CUS-11)
--    El cliente NO tiene cuenta (no hay login de clientes),
--    así que sus datos se guardan directo en el pedido.
-- ------------------------------------------------------------
CREATE TABLE pedidos (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,

  -- Datos del cliente (checkout como invitado, formulario: nombre,
  -- apellido, teléfono y correo)
  cliente_nombre VARCHAR(100) NOT NULL,
  cliente_apellido VARCHAR(100) NOT NULL,
  cliente_email VARCHAR(150) NOT NULL,
  cliente_telefono VARCHAR(30) NOT NULL,

  -- Entrega
  tipo_entrega ENUM('delivery', 'recojo_tienda') NOT NULL,
  direccion_envio VARCHAR(255) NULL, -- solo aplica si es delivery
  distancia_millas DECIMAL(6,2) NULL, -- solo aplica si es delivery
  costo_envio DECIMAL(10,2) NOT NULL DEFAULT 0.00,

  -- Montos
  subtotal DECIMAL(10,2) NOT NULL,
  impuesto DECIMAL(10,2) NOT NULL DEFAULT 0.00,
  comision DECIMAL(10,2) NOT NULL DEFAULT 0.00, -- comisión del método de pago manual
  total DECIMAL(10,2) NOT NULL,

  -- Pago:
  --  · stripe: nace 'pendiente' y solo pasa a 'pagado' cuando llega el
  --    webhook checkout.session.completed verificado por firma.
  --  · manual (Zelle/transferencia): nace 'por_verificar' y solo pasa a
  --    'pagado' cuando el admin confirma en el panel que el dinero llegó.
  metodo_pago VARCHAR(30) NOT NULL DEFAULT 'stripe',
  metodo_manual VARCHAR(50) NULL, -- nombre del método manual elegido (Zelle, PayPal…)
  stripe_checkout_session_id VARCHAR(120) NULL UNIQUE,
  stripe_payment_intent_id VARCHAR(120) NULL,
  estado_pago ENUM('pendiente', 'por_verificar', 'pagado', 'fallido', 'reembolsado', 'rechazado') NOT NULL DEFAULT 'pendiente',

  -- Estado logístico del pedido
  estado_pedido ENUM('pendiente', 'en_preparacion', 'enviado', 'entregado', 'cancelado')
    NOT NULL DEFAULT 'pendiente',

  creado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP,
  actualizado_en DATETIME NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,

  INDEX idx_pedidos_estado (estado_pedido),
  INDEX idx_pedidos_fecha (creado_en)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 5. Items de cada pedido
--    Se guarda nombre/precio "congelados" al momento de la compra,
--    para que un cambio de precio futuro no altere pedidos pasados.
-- ------------------------------------------------------------
CREATE TABLE pedido_items (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pedido_id INT UNSIGNED NOT NULL,
  producto_id INT UNSIGNED NULL, -- NULL permitido si el producto se elimina después
  nombre_producto VARCHAR(150) NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  cantidad INT UNSIGNED NOT NULL CHECK (cantidad > 0),
  subtotal DECIMAL(10,2) NOT NULL,
  -- Opciones elegidas por el cliente (JSON ["Color: Rojo", ...]) y su
  -- dedicatoria, "congeladas" al momento de la compra.
  opciones_texto TEXT NULL,
  dedicatoria TEXT NULL,

  CONSTRAINT fk_pedido_items_pedido
    FOREIGN KEY (pedido_id) REFERENCES pedidos(id) ON DELETE CASCADE,
  CONSTRAINT fk_pedido_items_producto
    FOREIGN KEY (producto_id) REFERENCES productos(id) ON DELETE SET NULL,

  INDEX idx_pedido_items_pedido (pedido_id)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 5b. Extras elegidos en cada línea del pedido (nombre y precio
--     "congelados" al momento de la compra).
-- ------------------------------------------------------------
CREATE TABLE pedido_item_extras (
  id INT UNSIGNED AUTO_INCREMENT PRIMARY KEY,
  pedido_item_id INT UNSIGNED NOT NULL,
  nombre_extra VARCHAR(100) NOT NULL,
  precio_unitario DECIMAL(10,2) NOT NULL,
  cantidad INT UNSIGNED NOT NULL CHECK (cantidad > 0),

  CONSTRAINT fk_pedido_item_extras_item
    FOREIGN KEY (pedido_item_id) REFERENCES pedido_items(id) ON DELETE CASCADE,

  INDEX idx_pedido_item_extras (pedido_item_id)
) ENGINE=InnoDB CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;

-- ------------------------------------------------------------
-- 6. Usuario MySQL de la aplicación — mínimo privilegio
--    (ejecutar esto desde el hPanel de Hostinger, ajustando
--    nombre de usuario/clave reales que te asigne Hostinger)
-- ------------------------------------------------------------
-- GRANT SELECT, INSERT, UPDATE, DELETE
--   ON u123456789_floreria.*
--   TO 'u123456789_app'@'localhost';
-- FLUSH PRIVILEGES;
