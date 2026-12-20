// Diccionario de traducciones ES/EN para la tienda pública.
// El panel admin permanece en español (uso interno).
export const translations = {
  es: {
    common: {
      close: 'Cerrar',
      delete: 'Eliminar',
      previous: 'Anterior',
      next: 'Siguiente',
      menu: 'Menú',
      checkoutSeoDescription: 'Finaliza tu compra de forma segura.',
      mapTitle: 'Ubicación tienda',
    },
    nav: {
      home: 'Inicio',
      contact: 'Contactos',
      about: 'Sobre nosotros',
      tracking: 'Seguimiento de pedido',
      search: 'Buscar',
      whatsapp: 'WhatsApp',
      call: 'Llamar',
      cart: 'Carrito',
    },
    notFoundPage: {
      seoTitle: 'Página no encontrada',
      heading: '404 — Página no encontrada',
      text: 'La página que buscas no existe o fue movida.',
      cta: 'Volver al inicio',
    },
    product: {
      buyNow: 'Comprar Ahora',
      addToCart: 'Añadir al carrito',
      added: 'Añadido',
      whatsappInquiry: 'Consultar por WhatsApp',
      whatsappInquiryMsg: 'Hola, quiero consultar sobre este producto: {product} — {url}',
      relatedTitle: 'También te puede interesar',
      notFound: 'Producto no encontrado.',
      backToStore: 'Volver a la tienda',
      extrasTitle: 'Extras disponibles',
      optionsTitle: 'Opciones',
      dedicationTitle: 'Dedicatoria (opcional)',
      dedicationPlaceholder: 'Escribe aquí tu mensaje…',
      words: 'palabras',
    },
    cart: {
      title: 'Carrito',
      empty: 'Tu carrito está vacío.',
      total: 'Total',
      goToCheckout: 'Ir al Checkout',
    },
    checkout: {
      summary: 'Resumen de pedido',
      total: 'Total',
      continue: 'CONTINUAR CON LA COMPRA',
      whatsappInquiry: 'Consultar por WhatsApp',
      whatsappInquiryIntro: 'Hola, quiero consultar sobre estos productos de mi carrito:',
      empty: 'Tu carrito está vacío.',
      nextStep:
        'Siguiente paso: elegir delivery / recojo en tienda (próximamente).',
      orderConfirmed: '¡Pago confirmado! Tu pedido ya está en camino de prepararse.',
      customer: {
        title: 'Tus datos de contacto',
        intro: 'Los usaremos para confirmar tu pedido.',
        firstName: 'Nombre',
        lastName: 'Apellido',
        phone: 'Número de teléfono',
        email: 'Correo electrónico',
        back: 'Volver',
        continueBtn: 'Continuar',
      },
      delivery: {
        title: '¿Cómo quieres recibir tu pedido?',
        delivery: 'Delivery',
        pickup: 'Recojo en tienda',
        pickupAt: 'Recoges tu pedido en:',
        pickupPhotoAlt: 'Fachada de nuestra tienda',
        address: 'Dirección',
        searchPlaceholder: 'Empieza a escribir tu dirección…',
        addressHint: 'Escribe y elige tu dirección de la lista para ubicarla exacta.',
        noSuggestions: 'Sin sugerencias. Escribe tu dirección completa y usa el botón para calcular.',
        unit: 'Apartamento, piso o referencia (opcional)',
        unitPlaceholder: 'Ej. Apt 3B, timbre 2',
        mapTitle: 'Ubicación de la entrega',
        mapHint: '¿El pin no está exacto? Arrástralo o toca el mapa para marcar el punto correcto.',
        mapHintEmpty: 'Busca tu dirección arriba o toca el mapa para marcar dónde entregamos.',
        pickupMapTitle: 'Ubicación de la tienda',
        pickupMapHint: 'Aquí recoges tu pedido.',
        city: 'Ciudad',
        state: 'Estado',
        zip: 'ZIP',
        calculate: 'Calcular costo de envío',
        estimatedDistance: 'Distancia estimada',
        miles: 'millas',
        shippingCost: 'Costo de envío',
        back: 'Volver',
        continueBtn: 'Continuar',
        errorGeocode: 'No se pudo verificar la dirección.',
        errorNotFound: 'No se encontró esa dirección. Verifica que esté completa.',
        errorGeneric: 'No se pudo calcular el envío. Intenta de nuevo.',
      },
      payment: {
        title: 'Pago seguro',
        orderFor: 'Pedido a nombre de',
        subtotal: 'Subtotal',
        shipping: 'Envío',
        tax: 'Impuestos',
        total: 'Total',
        methodTitle: '¿Cómo quieres pagar?',
        methodManual: 'Zelle / Transferencia',
        fee: 'Comisión {method} ({pct}%)',
        feeBadge: '+{pct}% comisión',
        guarantee:
          'Garantía de frescura: si tu pedido llega dañado o en mal estado, lo reponemos. Consulta nuestra política de reembolsos.',
        back: 'Volver',
        placeOrder: 'Confirmar pedido',
      },
    },
    manualPayment: {
      title: '¡Tu pedido está reservado!',
      subtitle: 'Completa tu pago para que empecemos a prepararlo.',
      amountTitle: 'Monto a pagar (sin comisión)',
      methodFeeNote: '+{pct}% comisión — total con este método: {total}',
      methodsTitle: 'Paga con cualquiera de estos métodos',
      stepsTitle: 'Sigue estos pasos',
      steps: [
        'Realiza el pago por el monto exacto usando uno de los métodos de arriba.',
        'Envíanos el comprobante (captura) por WhatsApp junto con tu número de pedido.',
        'Verificamos tu pago, confirmamos tu pedido y empezamos a prepararlo.',
      ],
      whatsappBtn: 'Enviar comprobante por WhatsApp',
      whatsappMsg: 'Hola, acabo de hacer el pedido #{id} por {total} y quiero enviar mi comprobante de pago.',
      trackNote:
        'Puedes consultar el estado de tu pedido en cualquier momento en la página de seguimiento, con tu número de pedido y tu correo.',
      emailSpamNote:
        'Te enviamos un correo con estos datos. Si no lo ves en unos minutos, revisa tu carpeta de spam o promociones.',
      noMethods: 'Contáctanos por WhatsApp para coordinar el pago.',
    },
    confirmation: {
      processingTitle: 'Confirmando tu pago…',
      processingText:
        'Estamos verificando la confirmación de tu banco. Esto toma solo unos segundos.',
      title: '¡Gracias por tu compra!',
      subtitle: 'Tu pago fue confirmado y ya estamos preparando tu pedido.',
      orderNumber: 'Pedido n.º',
      date: 'Fecha',
      summaryTitle: 'Resumen de tu pedido',
      deliveryTitle: 'Entrega',
      deliveryTo: 'Delivery a',
      pickupNote: 'Recojo en tienda',
      whatsNextTitle: '¿Qué sigue?',
      whatsNextSteps: [
        'Recibirás un recibo de pago en tu correo electrónico.',
        'Nuestro equipo preparará tu pedido con flores frescas.',
        'Te contactaremos por teléfono o WhatsApp para coordinar la entrega.',
      ],
      questionsTitle: '¿Dudas con tu pedido?',
      questionsText: 'Escríbenos y te ayudamos al instante:',
      trackOrder: 'Seguir mi pedido',
      backToStore: 'Volver a la tienda',
      saveNumber: 'Guarda tu número de pedido y tu correo para consultar el estado cuando quieras.',
      notFound: 'No pudimos cargar la información del pedido.',
    },
    tracking: {
      title: 'Seguimiento de pedido',
      intro:
        'Ingresa tu número de pedido y el correo con el que compraste para ver el estado de tu entrega.',
      orderNumber: 'Número de pedido',
      email: 'Correo electrónico',
      search: 'Buscar pedido',
      searching: 'Buscando…',
      statusTitle: 'Estado del pedido',
      stepPaid: 'Pago confirmado',
      stepPreparing: 'En preparación',
      stepShipped: 'En camino',
      stepDelivered: 'Entregado',
      cancelled: 'Este pedido fue cancelado. Contáctanos si tienes alguna duda.',
      verifying:
        'Estamos verificando tu pago. Apenas lo confirmemos, tu pedido pasará a preparación — te avisaremos por WhatsApp o teléfono.',
      orderedOn: 'Realizado el',
      itemsTitle: 'Artículos',
      helpText: '¿Necesitas ayuda con tu pedido? Contáctanos:',
    },
    trust: {
      localDelivery: 'Entrega local a domicilio',
      pickup: 'Recojo gratis en tienda',
      securePayment: 'Pago 100% seguro y verificado',
      freshness: 'Garantía de frescura',
    },
    whatsapp: {
      label: 'Escríbenos por WhatsApp',
    },
    policies: {
      backHome: 'Volver al inicio',
      contactCta: '¿Tienes preguntas? Contáctanos por los medios que aparecen al pie de la página.',
      terms: {
        title: 'Términos y condiciones',
        sections: [
          {
            h: 'Aceptación',
            p: [
              'Al realizar una compra en este sitio aceptas estos términos y condiciones. Los precios están expresados en dólares estadounidenses (USD) e incluyen la información de impuestos aplicable al momento del pago.',
            ],
          },
          {
            h: 'Pedidos y confirmación',
            p: [
              'Un pedido se considera confirmado únicamente cuando el pago ha sido procesado con éxito. Recibirás un recibo por correo electrónico y podrás consultar el estado de tu pedido en la página de seguimiento con tu número de pedido y tu correo.',
              'Nos reservamos el derecho de rechazar o cancelar un pedido en casos de error evidente de precio, sospecha de fraude o imposibilidad de entrega, con reembolso total.',
            ],
          },
          {
            h: 'Productos naturales y sustituciones',
            p: [
              'Trabajamos con flores frescas de temporada. Si alguna flor o envase no está disponible, podremos sustituirlo por otro de igual o mayor valor manteniendo el estilo y los colores del diseño, práctica estándar en floristería.',
            ],
          },
          {
            h: 'Responsabilidad de los datos de entrega',
            p: [
              'El cliente es responsable de proporcionar una dirección de entrega correcta y un teléfono de contacto válido. Si la entrega falla por datos incorrectos o ausencia del destinatario, coordinaremos un nuevo intento, que puede tener costo adicional.',
            ],
          },
        ],
      },
      delivery: {
        title: 'Política de entrega',
        sections: [
          {
            h: 'Zona de cobertura',
            p: [
              'Realizamos entregas a domicilio en nuestra zona local y alrededores. El costo de envío se calcula automáticamente en el checkout según la distancia en millas desde nuestra tienda.',
            ],
          },
          {
            h: 'Recojo en tienda',
            p: [
              'Puedes recoger tu pedido en nuestra tienda sin costo. La dirección exacta aparece en el checkout y en la página de contacto.',
            ],
          },
          {
            h: 'Coordinación de la entrega',
            p: [
              'Después de confirmar tu pago, te contactaremos por teléfono o WhatsApp para coordinar la fecha y franja horaria de entrega, especialmente en fechas de alta demanda como San Valentín o el Día de la Madre.',
            ],
          },
          {
            h: 'Entrega fallida',
            p: [
              'Si nadie recibe el pedido en la dirección indicada, te contactaremos de inmediato. Las flores son perecederas: un segundo intento de entrega puede requerir un costo adicional de envío.',
            ],
          },
        ],
      },
      refunds: {
        title: 'Reembolsos y garantía',
        sections: [
          {
            h: 'Garantía de frescura',
            p: [
              'Si tu arreglo llega dañado o en mal estado, contáctanos dentro de las 24 horas siguientes a la entrega con una foto del producto y lo reponemos sin costo o te reembolsamos, según prefieras.',
            ],
          },
          {
            h: 'Productos perecederos',
            p: [
              'Por la naturaleza perecedera de las flores, no aceptamos devoluciones una vez entregado el pedido en buen estado. Los productos no perecederos (peluches, globos, chocolates sin abrir) pueden cambiarse dentro de las 48 horas.',
            ],
          },
          {
            h: 'Cancelaciones',
            p: [
              'Puedes cancelar tu pedido con reembolso total siempre que aún no haya sido preparado ni enviado. Contáctanos lo antes posible con tu número de pedido.',
              'Los reembolsos se procesan por el mismo medio de pago (tarjeta) y suelen reflejarse en 5 a 10 días hábiles, según tu banco.',
            ],
          },
        ],
      },
      privacy: {
        title: 'Política de privacidad',
        sections: [
          {
            h: 'Qué datos recopilamos',
            p: [
              'Para procesar tu pedido solicitamos únicamente lo necesario: nombre, teléfono, correo electrónico y, si eliges delivery, la dirección de entrega.',
            ],
          },
          {
            h: 'Pagos',
            p: [
              'No procesamos ni almacenamos tarjetas de crédito o débito: el pago se realiza directamente a través de la plataforma que elijas (Zelle, PayPal, Western Union u otra disponible), fuera de nuestros servidores.',
            ],
          },
          {
            h: 'Uso de la información',
            p: [
              'Usamos tus datos exclusivamente para gestionar y entregar tu pedido y para contactarte sobre él. No vendemos ni compartimos tu información con terceros con fines publicitarios.',
            ],
          },
        ],
      },
      payments: {
        title: 'Formas de pago',
        sections: [
          {
            h: 'Pago en línea',
            p: [
              'Aceptamos pago por transferencia o billetera digital (Zelle, PayPal, Western Union u otras que veas disponibles al finalizar tu compra).',
              'Al confirmar tu pedido te mostramos los datos exactos para pagar con el método que prefieras. Envíanos el comprobante por WhatsApp y verificamos tu pago para confirmar el pedido.',
            ],
          },
          {
            h: 'Moneda',
            p: ['Todos los precios están expresados en dólares estadounidenses (USD).'],
          },
        ],
      },
    },
    home: {
      seoTitle: 'Florería en Chicago, IL – Entrega el Mismo Día',
      seoDescription:
        'Ramos, arreglos florales y regalos frescos en Chicago, IL. Entrega el mismo día y recojo en tienda. Flores para cumpleaños, aniversarios y condolencias.',
      promotions: 'Promociones',
      productsTitle: 'Productos',
      specialOffer: 'Oferta especial',
      highlightSmall: 'Cumpleaños que se recuerdan toda la vida',
      highlightTitle: 'El regalo que provoca un ¡WOOOW!',
      highlightText:
        'Celebrar su cumpleaños es celebrar la vida, porque la persona que tienes en el corazón merece lo mejor de ti.',
    },
    contact: {
      title: '¡Nos encantaría saber de ti!',
      intro:
        '¿Tienes alguna pregunta o necesitas ayuda para elegir el arreglo floral perfecto?',
      intro2here: 'estamos aquí para hacer que cada ocasión sea única y especial.',
      hours: 'Abierto 24 horas',
      locatedIn: 'Estamos ubicados en',
      faqTitle: 'Preguntas frecuentes',
      faqAnswer: 'Respuesta de ejemplo — contenido a definir.',
      faqs: [
        '¿Realizan entregas el mismo día?',
        '¿Puedo personalizar mi arreglo floral?',
        '¿Qué métodos de pago aceptan?',
        '¿En qué zonas realizan entregas?',
      ],
    },
    about: {
      title: 'Sobre Nosotros',
      subtitle:
        'Transformamos flores frescas en detalles que expresan emociones inolvidables.',
      historyTitle: 'Nuestra Historia',
      historyP1:
        'En Pipos Gifts creemos que las flores tienen el poder de expresar aquello que muchas veces las palabras no alcanzan a decir. Todo comenzó con un sueño: crear un espacio donde cada ramo y cada detalle transmitieran emociones auténticas y acompañaran los momentos más importantes de la vida.',
      historyP2:
        'Lo que inició como un pequeño proyecto impulsado por la pasión por el arte floral, con el tiempo se convirtió en una florería dedicada a diseñar arreglos para cada ocasión. Desde un cumpleaños lleno de alegría, un aniversario inolvidable, el nacimiento de un ser querido o un gesto de agradecimiento, hasta un homenaje cargado de respeto y cariño.',
      momentsTitle: 'Creando momentos inolvidables',
      momentsP1:
        'Cada creación de Pipos Gifts es elaborada con flores frescas, seleccionadas cuidadosamente y combinadas con creatividad para ofrecer un regalo que deje una huella especial. Más que vender flores, buscamos crear experiencias, despertar sonrisas y fortalecer los lazos entre las personas.',
      momentsP2:
        'Hoy seguimos creciendo con el mismo propósito que nos inspiró desde el primer día: ayudar a nuestros clientes a convertir cualquier ocasión en un recuerdo inolvidable, porque sabemos que un detalle entregado con el corazón puede iluminar el día de alguien. Pipos Gifts es más que una florería; es el lugar donde cada flor cuenta una historia y cada regalo transmite una emoción.',
    },
    footer: {
      tagline:
        'Llevamos más de x años entregando amor a través de flores y regalos.',
      menuTitle: 'MENÚ',
      linkContact: 'Contacto',
      linkTracking: 'Seguimiento de pedido',
      linkPayments: 'Formas de pago',
      linkFaq: 'Preguntas frecuentes',
      linkAbout: 'Sobre nosotros',
      infoTitle: 'INFORMACIÓN',
      infoLocate: 'Ubica nuestra tienda',
      infoPickup: 'Recojo en tienda',
      policiesTitle: 'POLÍTICAS',
      linkTerms: 'Términos y condiciones',
      linkDelivery: 'Política de entrega',
      linkRefunds: 'Reembolsos y garantía',
      linkPrivacy: 'Privacidad',
    },
  },

  en: {
    common: {
      close: 'Close',
      delete: 'Delete',
      previous: 'Previous',
      next: 'Next',
      menu: 'Menu',
      checkoutSeoDescription: 'Complete your purchase securely.',
      mapTitle: 'Store location',
    },
    nav: {
      home: 'Home',
      contact: 'Contact',
      about: 'About us',
      tracking: 'Order tracking',
      search: 'Search',
      whatsapp: 'WhatsApp',
      call: 'Call',
      cart: 'Cart',
    },
    notFoundPage: {
      seoTitle: 'Page not found',
      heading: '404 — Page not found',
      text: "The page you're looking for doesn't exist or was moved.",
      cta: 'Back to home',
    },
    product: {
      buyNow: 'Buy Now',
      addToCart: 'Add to cart',
      added: 'Added',
      whatsappInquiry: 'Ask on WhatsApp',
      whatsappInquiryMsg: "Hi, I'd like to ask about this product: {product} — {url}",
      relatedTitle: 'You may also like',
      notFound: 'Product not found.',
      extrasTitle: 'Available extras',
      optionsTitle: 'Options',
      dedicationTitle: 'Card message (optional)',
      dedicationPlaceholder: 'Write your message here…',
      words: 'words',
      backToStore: 'Back to store',
    },
    cart: {
      title: 'Cart',
      empty: 'Your cart is empty.',
      total: 'Total',
      goToCheckout: 'Go to Checkout',
    },
    checkout: {
      summary: 'Order summary',
      total: 'Total',
      continue: 'CONTINUE TO PAYMENT',
      whatsappInquiry: 'Ask on WhatsApp',
      whatsappInquiryIntro: "Hi, I'd like to ask about these products in my cart:",
      empty: 'Your cart is empty.',
      nextStep: 'Next step: choose delivery / store pickup (coming soon).',
      orderConfirmed: 'Payment confirmed! Your order is on its way to being prepared.',
      customer: {
        title: 'Your contact details',
        intro: "We'll use this to confirm your order.",
        firstName: 'First name',
        lastName: 'Last name',
        phone: 'Phone number',
        email: 'Email address',
        back: 'Back',
        continueBtn: 'Continue',
      },
      delivery: {
        title: 'How would you like to get your order?',
        delivery: 'Delivery',
        pickup: 'Store pickup',
        pickupAt: 'Pick up your order at:',
        pickupPhotoAlt: 'Our storefront',
        address: 'Address',
        searchPlaceholder: 'Start typing your address…',
        addressHint: 'Type and pick your address from the list so we locate it exactly.',
        noSuggestions: 'No suggestions. Type your full address and use the button to calculate.',
        unit: 'Apartment, floor or landmark (optional)',
        unitPlaceholder: 'e.g. Apt 3B, ring bell 2',
        mapTitle: 'Delivery location',
        mapHint: 'Pin not exact? Drag it or tap the map to mark the right spot.',
        mapHintEmpty: 'Search your address above, or tap the map to mark where we deliver.',
        pickupMapTitle: 'Store location',
        pickupMapHint: 'This is where you pick up your order.',
        city: 'City',
        state: 'State',
        zip: 'ZIP',
        calculate: 'Calculate shipping cost',
        estimatedDistance: 'Estimated distance',
        miles: 'miles',
        shippingCost: 'Shipping cost',
        back: 'Back',
        continueBtn: 'Continue',
        errorGeocode: "We couldn't verify that address.",
        errorNotFound: "We couldn't find that address. Make sure it's complete.",
        errorGeneric: "We couldn't calculate shipping. Please try again.",
      },
      payment: {
        title: 'Secure payment',
        orderFor: 'Order for',
        subtotal: 'Subtotal',
        shipping: 'Shipping',
        tax: 'Tax',
        total: 'Total',
        methodTitle: 'How would you like to pay?',
        methodManual: 'Zelle / Bank transfer',
        fee: '{method} fee ({pct}%)',
        feeBadge: '+{pct}% fee',
        guarantee:
          'Freshness guarantee: if your order arrives damaged or in poor condition, we will replace it. See our refund policy.',
        back: 'Back',
        placeOrder: 'Place order',
      },
    },
    manualPayment: {
      title: 'Your order is reserved!',
      subtitle: 'Complete your payment so we can start preparing it.',
      amountTitle: 'Amount to pay (no fee)',
      methodFeeNote: '+{pct}% fee — total with this method: {total}',
      methodsTitle: 'Pay with any of these methods',
      stepsTitle: 'Follow these steps',
      steps: [
        'Send the payment for the exact amount using one of the methods above.',
        'Send us the payment proof (screenshot) via WhatsApp along with your order number.',
        'We verify your payment, confirm your order and start preparing it.',
      ],
      whatsappBtn: 'Send proof via WhatsApp',
      whatsappMsg: 'Hi, I just placed order #{id} for {total} and I want to send my payment proof.',
      trackNote:
        'You can check your order status anytime on the tracking page, using your order number and email.',
      emailSpamNote:
        "We sent you an email with these details. If you don't see it in a few minutes, check your spam or promotions folder.",
      noMethods: 'Contact us on WhatsApp to coordinate the payment.',
    },
    confirmation: {
      processingTitle: 'Confirming your payment…',
      processingText:
        "We're verifying the confirmation from your bank. This only takes a few seconds.",
      title: 'Thank you for your purchase!',
      subtitle: 'Your payment was confirmed and we are already preparing your order.',
      orderNumber: 'Order #',
      date: 'Date',
      summaryTitle: 'Your order summary',
      deliveryTitle: 'Delivery',
      deliveryTo: 'Delivery to',
      pickupNote: 'Store pickup',
      whatsNextTitle: "What's next?",
      whatsNextSteps: [
        'You will receive a payment receipt in your email.',
        'Our team will prepare your order with fresh flowers.',
        'We will contact you by phone or WhatsApp to coordinate the delivery.',
      ],
      questionsTitle: 'Questions about your order?',
      questionsText: 'Reach out and we will help you right away:',
      trackOrder: 'Track my order',
      backToStore: 'Back to store',
      saveNumber: 'Save your order number and email to check the status anytime.',
      notFound: "We couldn't load the order information.",
    },
    tracking: {
      title: 'Order tracking',
      intro:
        'Enter your order number and the email you used at checkout to see the status of your delivery.',
      orderNumber: 'Order number',
      email: 'Email address',
      search: 'Find my order',
      searching: 'Searching…',
      statusTitle: 'Order status',
      stepPaid: 'Payment confirmed',
      stepPreparing: 'Being prepared',
      stepShipped: 'On its way',
      stepDelivered: 'Delivered',
      cancelled: 'This order was cancelled. Contact us if you have any questions.',
      verifying:
        "We're verifying your payment. As soon as we confirm it, your order will move to preparation — we'll let you know via WhatsApp or phone.",
      orderedOn: 'Placed on',
      itemsTitle: 'Items',
      helpText: 'Need help with your order? Contact us:',
    },
    trust: {
      localDelivery: 'Local home delivery',
      pickup: 'Free store pickup',
      securePayment: '100% secure, verified payment',
      freshness: 'Freshness guarantee',
    },
    whatsapp: {
      label: 'Chat with us on WhatsApp',
    },
    policies: {
      backHome: 'Back to home',
      contactCta: 'Questions? Reach us through any of the channels in the page footer.',
      terms: {
        title: 'Terms and conditions',
        sections: [
          {
            h: 'Acceptance',
            p: [
              'By placing an order on this site you accept these terms and conditions. Prices are expressed in US dollars (USD) and applicable tax information is shown at checkout.',
            ],
          },
          {
            h: 'Orders and confirmation',
            p: [
              'An order is considered confirmed only once payment has been processed successfully. You will receive a receipt by email and you can check your order status on the tracking page using your order number and email.',
              'We reserve the right to refuse or cancel an order in cases of obvious pricing errors, suspected fraud, or inability to deliver, with a full refund.',
            ],
          },
          {
            h: 'Natural products and substitutions',
            p: [
              'We work with fresh seasonal flowers. If a specific flower or container is unavailable, we may substitute it with one of equal or greater value while keeping the style and colors of the design — standard florist practice.',
            ],
          },
          {
            h: 'Delivery information responsibility',
            p: [
              'The customer is responsible for providing a correct delivery address and a valid contact phone number. If delivery fails due to incorrect information or recipient absence, we will coordinate a new attempt, which may involve an additional fee.',
            ],
          },
        ],
      },
      delivery: {
        title: 'Delivery policy',
        sections: [
          {
            h: 'Coverage area',
            p: [
              'We deliver locally and to surrounding areas. Shipping cost is calculated automatically at checkout based on the distance in miles from our store.',
            ],
          },
          {
            h: 'Store pickup',
            p: [
              'You can pick up your order at our store free of charge. The exact address is shown at checkout and on the contact page.',
            ],
          },
          {
            h: 'Delivery coordination',
            p: [
              'After your payment is confirmed, we will contact you by phone or WhatsApp to coordinate the delivery date and time window, especially on high-demand dates like Valentine’s Day or Mother’s Day.',
            ],
          },
          {
            h: 'Failed delivery',
            p: [
              'If nobody receives the order at the provided address, we will contact you immediately. Flowers are perishable: a second delivery attempt may require an additional shipping fee.',
            ],
          },
        ],
      },
      refunds: {
        title: 'Refunds and guarantee',
        sections: [
          {
            h: 'Freshness guarantee',
            p: [
              'If your arrangement arrives damaged or in poor condition, contact us within 24 hours of delivery with a photo of the product and we will replace it free of charge or refund you — your choice.',
            ],
          },
          {
            h: 'Perishable products',
            p: [
              'Due to the perishable nature of flowers, we do not accept returns once an order has been delivered in good condition. Non-perishable products (plush toys, balloons, unopened chocolates) can be exchanged within 48 hours.',
            ],
          },
          {
            h: 'Cancellations',
            p: [
              'You can cancel your order with a full refund as long as it has not yet been prepared or shipped. Contact us as soon as possible with your order number.',
              'Refunds are issued to the same payment method (card) and usually appear within 5 to 10 business days, depending on your bank.',
            ],
          },
        ],
      },
      privacy: {
        title: 'Privacy policy',
        sections: [
          {
            h: 'What data we collect',
            p: [
              'To process your order we only ask for what is necessary: name, phone, email and, if you choose delivery, the delivery address.',
            ],
          },
          {
            h: 'Payments',
            p: [
              "We never process or store credit or debit cards: payment is made directly through the platform you choose (Zelle, PayPal, Western Union, or another available option), outside our servers.",
            ],
          },
          {
            h: 'Use of information',
            p: [
              'We use your data exclusively to manage and deliver your order and to contact you about it. We do not sell or share your information with third parties for advertising purposes.',
            ],
          },
        ],
      },
      payments: {
        title: 'Payment methods',
        sections: [
          {
            h: 'Online payment',
            p: [
              'We accept payment by bank transfer or digital wallet (Zelle, PayPal, Western Union, or others available at checkout).',
              "Once you confirm your order, we show you the exact details to pay with the method you prefer. Send us the proof of payment via WhatsApp and we'll verify it to confirm your order.",
            ],
          },
          {
            h: 'Currency',
            p: ['All prices are expressed in US dollars (USD).'],
          },
        ],
      },
    },
    home: {
      seoTitle: 'Florist in Chicago, IL – Same-Day Flower Delivery',
      seoDescription:
        'Fresh flower bouquets, arrangements and gifts in Chicago, IL. Same-day delivery and store pickup available. Flowers for birthdays, anniversaries and sympathy.',
      promotions: 'Promotions',
      productsTitle: 'Products',
      specialOffer: 'Special offer',
      highlightSmall: 'Birthdays remembered for a lifetime',
      highlightTitle: 'The gift that makes them go WOOOW!',
      highlightText:
        'Celebrating their birthday is celebrating life, because the person you hold in your heart deserves the best of you.',
    },
    contact: {
      title: "We'd love to hear from you!",
      intro:
        'Have a question or need help choosing the perfect floral arrangement?',
      intro2here: "we're here to make every occasion unique and special.",
      hours: 'Open 24 hours',
      locatedIn: 'Find us at',
      faqTitle: 'Frequently asked questions',
      faqAnswer: 'Sample answer — content to be defined.',
      faqs: [
        'Do you offer same-day delivery?',
        'Can I customize my floral arrangement?',
        'What payment methods do you accept?',
        'Which areas do you deliver to?',
      ],
    },
    about: {
      title: 'About Us',
      subtitle:
        'We turn fresh flowers into details that express unforgettable emotions.',
      historyTitle: 'Our Story',
      historyP1:
        "At Pipo's Gifts we believe flowers have the power to express what words often cannot say. It all began with a dream: to create a space where every bouquet and every detail conveys authentic emotions and accompanies life's most important moments.",
      historyP2:
        'What started as a small project driven by a passion for floral art grew over time into a flower shop dedicated to designing arrangements for every occasion. From a joyful birthday, an unforgettable anniversary, the birth of a loved one or a gesture of gratitude, to a tribute filled with respect and affection.',
      momentsTitle: 'Creating unforgettable moments',
      momentsP1:
        "Every Pipo's Gifts creation is made with fresh flowers, carefully selected and combined with creativity to offer a gift that leaves a special mark. More than selling flowers, we seek to create experiences, spark smiles and strengthen the bonds between people.",
      momentsP2:
        "Today we keep growing with the same purpose that inspired us from day one: helping our customers turn any occasion into an unforgettable memory, because we know a detail given from the heart can brighten someone's day. Pipo's Gifts is more than a flower shop; it's the place where every flower tells a story and every gift conveys an emotion.",
    },
    footer: {
      tagline:
        'For over x years we have delivered love through flowers and gifts.',
      menuTitle: 'MENU',
      linkContact: 'Contact',
      linkTracking: 'Order tracking',
      linkPayments: 'Payment methods',
      linkFaq: 'FAQ',
      linkAbout: 'About us',
      infoTitle: 'INFORMATION',
      infoLocate: 'Find our store',
      infoPickup: 'Store pickup',
      policiesTitle: 'POLICIES',
      linkTerms: 'Terms and conditions',
      linkDelivery: 'Delivery policy',
      linkRefunds: 'Refunds and guarantee',
      linkPrivacy: 'Privacy',
    },
  },
}
