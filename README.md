# Pipo's Gifts · E-commerce de flores y regalos

Tienda en línea para un negocio de Chicago, con catálogo, carrito, entrega por distancia, pagos y panel de administración.

Sitio en línea: [piposgifts.com](https://piposgifts.com)

## Qué resuelve

- **Compra sin registro:** catálogo, opciones por producto, extras, dedicatoria y seguimiento del pedido.
- **Entrega o recojo:** el costo de envío se calcula según la distancia en el mapa.
- **Pagos:** integración con Stripe Checkout y métodos manuales con verificación del administrador.
- **Panel:** productos, categorías, pedidos, envíos, pagos y datos de la tienda.
- **Interfaz en español e inglés**, SEO por página y mapa del sitio dinámico.

## Tecnología

| Capa | Herramientas |
|---|---|
| Frontend (`pipos-frontend/`) | React 19, Vite, React Router, Leaflet |
| API (`api/`) | PHP con PDO, Stripe, SMTP |
| Base de datos (`database/`) | MySQL |

## Decisiones técnicas

- Un pago con tarjeta pasa a "pagado" solo cuando llega el webhook de Stripe con firma verificada.
- El pedido guarda nombre y precio de cada producto al momento de la compra, así los cambios futuros no alteran pedidos anteriores.
- Límite de intentos en el inicio de sesión y en la creación de pedidos.

## Cómo ejecutarlo

1. Crea una base MySQL e importa `database/schema.sql`.
2. Completa tus datos en `api/config.php` o crea `api/config.local.php`.
3. Inicia la API y el frontend:

```bash
php -S localhost:8080            # desde la raíz del repositorio
cd pipos-frontend
npm install
npm run dev
```

Abre `api/instalar.php` una sola vez para crear el usuario administrador.

## Sobre este repositorio

Versión de portafolio publicada con autorización del negocio. No incluye credenciales, datos de clientes ni configuración de producción; los nombres, precios y contactos son de demostración. El código se comparte para revisión, no para reutilización comercial.

**Autor:** Fabrizio Castro · [GitHub](https://github.com/fabrizioncastro-star) · [LinkedIn](https://www.linkedin.com/in/fabrizio-castro-roca)
