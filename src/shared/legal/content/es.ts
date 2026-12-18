import type { LegalContent } from '../types';

/**
 * Spanish legal pages, for customers from rural Mexico: "usted", short sentences, everyday words.
 * DRAFT: a translation of the English draft, not yet read by a native speaker or by an attorney.
 * Keep each section's English `id`: the EN/ES toggle keeps the #section in the URL, so the reader
 * lands on the same section in the other language (a unit test checks this).
 *
 * The two versions must say the same thing. Change both, and LEGAL_VERSION, in the same commit.
 */
export const es: LegalContent = {
  privacy: {
    summary: [
      'Usamos sus datos solo para contestar su pedido de cotización y para hacer el trabajo que usted nos pida.',
      'No vendemos sus datos. Este sitio no tiene anuncios, no le sigue la pista y no mide sus visitas.',
      'Puede pedirnos en cualquier momento ver, corregir o borrar sus datos.',
    ],
    sections: [
      {
        id: 'who-we-are',
        heading: 'Quiénes somos',
        blocks: [
          {
            kind: 'p',
            text: '{business} es un contratista de remodelación en el área de Oklahoma City. Esta política es para este sitio web y para los pedidos de cotización que se mandan por aquí. Cuando decimos "nosotros", hablamos de {business}.',
          },
          { kind: 'p', text: 'Si tiene preguntas sobre sus datos, comuníquese con nosotros:' },
          { kind: 'contact' },
        ],
      },
      {
        id: 'what-we-collect',
        heading: 'Qué datos recibimos cuando pide una cotización',
        blocks: [
          { kind: 'p', text: 'Cuando usted manda el formulario de cotización, recibimos:' },
          {
            kind: 'list',
            items: [
              'El trabajo que necesita, por ejemplo concreto o azulejo.',
              'El día y la hora en que le gustaría que lo visitemos.',
              'Dónde es el trabajo: su ciudad y su código postal, y su calle y número si nos los da.',
              'Su nombre y su número de teléfono.',
              'Cómo quiere que nos comuniquemos: llamada, mensaje de texto o WhatsApp.',
              'El idioma en que usó el formulario, español o inglés.',
              'Lo que usted escriba en las notas.',
            ],
          },
          {
            kind: 'p',
            text: 'Los necesitamos para saber si trabajamos en su zona, para planear la visita y para comunicarnos con usted. La calle y las notas son opcionales.',
          },
          {
            kind: 'p',
            text: 'También agregamos nuestras propias notas a su pedido, por ejemplo cuándo le llamamos y cuándo es la visita.',
          },
        ],
      },
      {
        id: 'collected-automatically',
        heading: 'Qué se recibe sin que usted lo escriba',
        blocks: [
          {
            kind: 'p',
            text: 'Como en todo sitio web, las computadoras que hacen funcionar este sitio ven su dirección IP (la dirección de su conexión a internet) y datos básicos de su navegador cuando nos visita. Nuestra compañía de hospedaje, Cloudflare, los usa para mostrarle las páginas, para proteger el sitio y para evitar que se manden demasiados formularios desde la misma conexión. Cloudflare guarda un registro de estas visitas por poco tiempo.',
          },
          {
            kind: 'p',
            text: 'Nuestros propios registros solo anotan que llegó un pedido, con un número de referencia. No incluyen su nombre, su teléfono ni su dirección.',
          },
          {
            kind: 'p',
            text: 'No usamos programas para medir visitas, ni rastreadores de anuncios, ni el píxel de Facebook, ni ninguna otra herramienta para seguirle la pista.',
          },
        ],
      },
      {
        id: 'saved-in-your-browser',
        heading: 'Qué se guarda en su navegador',
        blocks: [
          {
            kind: 'p',
            text: 'Este sitio no usa cookies con los visitantes. Guarda tres cosas pequeñas en su propio navegador (el programa con el que abre páginas web en su teléfono o computadora). Se quedan en su aparato y nunca nos llegan:',
          },
          {
            kind: 'list',
            items: [
              'El idioma que escogió, español o inglés.',
              'Si escogió la pantalla oscura o la clara.',
              'Sus respuestas del formulario de cotización mientras lo llena, para que no las pierda si abre otra página. Se borran cuando manda el formulario o cuando cierra la pestaña.',
            ],
          },
          { kind: 'p', text: 'Las puede borrar cuando quiera, borrando los datos de este sitio en su navegador.' },
        ],
      },
      {
        id: 'how-we-use-it',
        heading: 'Para qué usamos sus datos',
        blocks: [
          {
            kind: 'list',
            items: [
              'Para comunicarnos con usted sobre su pedido, de la forma que usted escogió.',
              'Para planear y hacer la visita de cotización, y el trabajo si usted nos contrata.',
              'Para llevar un registro de los trabajos que hemos hecho.',
              'Para proteger el sitio y el formulario contra mensajes basura y abusos.',
            ],
          },
          {
            kind: 'p',
            text: 'No usamos sus datos para anuncios y no lo ponemos en ninguna lista de publicidad. No le mandaremos mensajes de otra cosa que no sea su pedido, a menos que usted nos lo pida.',
          },
        ],
      },
      {
        id: 'who-else-sees-it',
        heading: 'Quién más ve sus datos',
        blocks: [
          { kind: 'p', text: 'No vendemos ni rentamos sus datos, y no los compartimos para anuncios.' },
          {
            kind: 'p',
            text: 'Cloudflare hace funcionar este sitio para nosotros. Guarda las páginas y la base de datos donde se guardan los pedidos. También puede mandar una copia de su pedido a nuestro propio correo electrónico, y hacer una revisión en el formulario para distinguir a las personas de los programas que mandan mensajes basura (Cloudflare Turnstile). Cloudflare tiene su propia política de privacidad para los datos que maneja.',
          },
          {
            kind: 'p',
            text: 'También podemos compartir datos cuando la ley lo exija, por ejemplo por orden de un juez, o para proteger la seguridad de alguien.',
          },
        ],
      },
      {
        id: 'other-websites',
        heading: 'Otros sitios web',
        blocks: [
          {
            kind: 'p',
            text: 'Nuestra página de Facebook y WhatsApp son de otras compañías. Cuando los usa, se aplican sus políticas de privacidad. En este sitio no se carga nada de Facebook.',
          },
        ],
      },
      {
        id: 'how-long-we-keep-it',
        heading: 'Cuánto tiempo guardamos sus datos',
        blocks: [
          {
            kind: 'p',
            text: 'Guardamos su pedido el tiempo que lo necesitemos para contestarle, hacer el trabajo y llevar el registro de nuestros trabajos. Estamos escogiendo un plazo fijo, y esta página lo dirá cuando lo tengamos. Puede pedirnos que borremos su pedido antes.',
          },
        ],
      },
      {
        id: 'your-choices',
        heading: 'Lo que usted puede pedir',
        blocks: [
          { kind: 'p', text: 'Usted nos puede pedir que:' },
          {
            kind: 'list',
            items: [
              'Le digamos qué datos tenemos de usted.',
              'Los corrijamos si están mal.',
              'Los borremos.',
              'Dejemos de comunicarnos con usted.',
            ],
          },
          {
            kind: 'p',
            text: 'Comuníquese con nosotros de cualquiera de las formas que aparecen en "Quiénes somos". Puede ser que le pidamos confirmar su número de teléfono, para saber que el pedido de verdad viene de usted. Le contestaremos en un plazo de 30 días, y no lo trataremos diferente por pedirlo.',
          },
        ],
      },
      {
        id: 'security',
        heading: 'Cómo protegemos sus datos',
        blocks: [
          {
            kind: 'p',
            text: 'Todo el sitio usa una conexión segura (HTTPS). Solo el dueño del negocio puede ver los pedidos, con una contraseña. Este sitio nunca le pide números de tarjeta, datos del banco ni número de Seguro Social. Ningún sistema es perfectamente seguro, pero cuidamos sus datos.',
          },
        ],
      },
      {
        id: 'children',
        heading: 'Niños',
        blocks: [
          {
            kind: 'p',
            text: 'Este sitio es para adultos que quieren arreglar algo en su casa. No recibimos a propósito datos de niños menores de 13 años. Si cree que un niño nos mandó sus datos, avísenos y los borraremos.',
          },
        ],
      },
      {
        id: 'changes',
        heading: 'Cambios a esta política',
        blocks: [
          {
            kind: 'p',
            text: 'Cuando cambiemos esta política, pondremos la nueva fecha arriba en esta página. Si un cambio afecta cómo usamos datos que ya tenemos, lo diremos claramente aquí.',
          },
          { kind: 'link', doc: 'terms', text: 'Lea nuestros Términos y condiciones' },
        ],
      },
    ],
  },

  terms: {
    summary: [
      'La cotización es gratis, y usted no tiene que contratarnos.',
      'Mandar el formulario es pedir una visita. La visita no está apartada hasta que se la confirmemos.',
      'Todo trabajo que hagamos se acuerda con usted por escrito, y ese acuerdo es lo que vale primero.',
    ],
    sections: [
      {
        id: 'about-these-terms',
        heading: 'Sobre estos términos',
        blocks: [
          {
            kind: 'p',
            text: 'Estos términos son para el uso de este sitio web y para los pedidos de cotización que se mandan por aquí. Al usar el sitio o mandar el formulario, usted acepta estos términos. Si no está de acuerdo, por favor no use el sitio. Cuando decimos "nosotros", hablamos de {business}.',
          },
        ],
      },
      {
        id: 'free-estimates',
        heading: 'Cotizaciones gratis',
        blocks: [
          {
            kind: 'list',
            items: [
              'La cotización es gratis. No tiene que contratarnos después de la visita.',
              'Mandar el formulario es pedir una visita. No está apartada hasta que confirmemos con usted el día y la hora.',
              'El día y la hora que usted escoge son una preferencia. Si no podemos ir ese día, le ofreceremos otro.',
              'Puede ser que no podamos aceptar todos los trabajos, por ejemplo si están fuera de nuestra zona.',
            ],
          },
        ],
      },
      {
        id: 'estimates-are-not-contracts',
        heading: 'Una cotización no es un contrato',
        blocks: [
          {
            kind: 'p',
            text: 'Una cotización es nuestro precio por el trabajo que vimos en la visita. No es un contrato. Antes de empezar cualquier trabajo, nos ponemos de acuerdo con usted por escrito sobre el trabajo, el precio, las fechas, cómo nos paga y cualquier garantía. Ese acuerdo escrito es lo que vale. Si dice algo diferente a este sitio web, vale lo que dice el acuerdo escrito.',
          },
        ],
      },
      {
        id: 'your-information',
        heading: 'Sus datos',
        blocks: [
          {
            kind: 'p',
            text: 'Por favor dé datos correctos, para que podamos comunicarnos con usted y encontrar el lugar del trabajo. No mande un pedido a nombre de otra persona sin su permiso. Nuestra Política de privacidad explica qué hacemos con sus datos.',
          },
          { kind: 'link', doc: 'privacy', text: 'Lea nuestra Política de privacidad' },
        ],
      },
      {
        id: 'how-we-contact-you',
        heading: 'Cómo nos comunicamos con usted',
        blocks: [
          {
            kind: 'p',
            text: 'Al mandar el formulario, usted acepta que nos comuniquemos con usted sobre su pedido de la forma que escogió: llamada, mensaje de texto o WhatsApp. Son mensajes personales de nosotros, no publicidad automática. Su compañía de teléfono puede cobrarle lo normal por mensajes y datos. Puede pedirnos que paremos cuando quiera, contestando un mensaje o en una llamada.',
          },
        ],
      },
      {
        id: 'using-this-website',
        heading: 'Uso de este sitio',
        blocks: [
          { kind: 'p', text: 'Por favor no:' },
          {
            kind: 'list',
            items: [
              'Mande pedidos falsos o mensajes basura.',
              'Trate de entrar a partes del sitio que no son públicas, ni de afectar cómo funciona.',
              'Use programas automáticos para mandar el formulario o para copiar el sitio.',
            ],
          },
          { kind: 'p', text: 'Podemos bloquear los pedidos que no cumplan estas reglas.' },
        ],
      },
      {
        id: 'information-on-this-site',
        heading: 'La información de este sitio',
        blocks: [
          {
            kind: 'p',
            text: 'Tratamos de que la información de este sitio sea correcta, pero describe nuestros servicios en general. No es una promesa sobre un trabajo en particular. Las imágenes muestran el tipo de trabajo que hacemos; algunas son ilustraciones, no fotos de nuestros propios trabajos terminados. Nuestros servicios, nuestra zona de trabajo y nuestras fechas disponibles pueden cambiar.',
          },
        ],
      },
      {
        id: 'our-name-and-content',
        heading: 'Nuestro nombre y nuestro contenido',
        blocks: [
          {
            kind: 'p',
            text: 'El nombre {business}, el logotipo, los textos y las imágenes de este sitio son nuestros o los usamos con permiso. Por favor no los copie para un negocio sin preguntarnos.',
          },
        ],
      },
      {
        id: 'other-websites',
        heading: 'Otros sitios web',
        blocks: [
          {
            kind: 'p',
            text: 'Los enlaces a Facebook, WhatsApp y otros sitios están para ayudarle. Nosotros no manejamos esos sitios, y se aplican sus propios términos.',
          },
        ],
      },
      {
        id: 'the-website-itself',
        heading: 'El sitio web en sí',
        blocks: [
          {
            kind: 'p',
            text: 'Ofrecemos este sitio web tal como está. Hacemos lo posible para que funcione bien y sea correcto, pero no podemos prometer que siempre esté disponible o que no tenga errores. Hasta donde lo permite la ley, no somos responsables de pérdidas que vengan del uso del sitio web en sí. Esto no limita un acuerdo escrito por un trabajo que hagamos para usted, ni ningún derecho que usted tenga bajo las leyes de Oklahoma que no se pueda limitar.',
          },
        ],
      },
      {
        id: 'oklahoma-law',
        heading: 'Leyes de Oklahoma',
        blocks: [
          {
            kind: 'p',
            text: 'Estos términos se rigen por las leyes del Estado de Oklahoma. Cualquier desacuerdo sobre ellos se verá en los tribunales del Condado de Oklahoma, Oklahoma, a menos que la ley diga otra cosa.',
          },
        ],
      },
      {
        id: 'changes-and-questions',
        heading: 'Cambios y preguntas',
        blocks: [
          {
            kind: 'p',
            text: 'Podemos actualizar estos términos. La fecha arriba en esta página dice cuándo cambiaron por última vez. Si tiene alguna pregunta, comuníquese con nosotros:',
          },
          { kind: 'contact' },
        ],
      },
    ],
  },

  accessibility: {
    summary: [
      'Queremos que todas las personas puedan usar este sitio web y pedir una cotización, también quienes usan un lector de pantalla, solo el teclado, letra grande o un teléfono.',
      'Nuestra meta es cumplir las Pautas de Accesibilidad para el Contenido Web (WCAG) 2.2, nivel AA. Todavía no terminamos una revisión completa a mano, así que hoy el sitio cumple esa meta solo en parte.',
      'Si algo le impide usar el sitio, avísenos y le ayudamos de otra forma.',
    ],
    sections: [
      {
        id: 'what-we-have-done',
        heading: 'Lo que hemos hecho',
        blocks: [
          {
            kind: 'list',
            items: [
              'Letra grande, en Atkinson Hyperlegible, un tipo de letra hecho para que sea fácil de leer para personas que ven poco.',
              'Botones y enlaces grandes, de al menos 44 por 44 píxeles, para que sean fáciles de tocar.',
              'El formulario de cotización hace una pregunta por pantalla y usa dibujos para escoger, así casi no hay que escribir.',
              'Cada página en español y en inglés, marcada con su idioma para que los lectores de pantalla usen la voz correcta.',
              'Pantalla oscura y pantalla clara, con el contraste del texto revisado en las dos.',
              'Un enlace para "Ir al contenido", títulos en orden, un nombre en cada campo del formulario, y mensajes de error que los lectores de pantalla leen en voz alta.',
              'Las animaciones se apagan cuando su aparato está configurado para reducir el movimiento.',
              'Las páginas se pueden leer sin JavaScript. El formulario de cotización sí lo necesita.',
            ],
          },
        ],
      },
      {
        id: 'how-we-check',
        heading: 'Cómo lo revisamos',
        blocks: [
          {
            kind: 'p',
            text: 'Unas pruebas automáticas abren nuestras páginas en cuatro tamaños de pantalla (dos teléfonos, una tableta y una computadora), con pantalla oscura y clara, en español y en inglés. Buscan problemas de accesibilidad con la herramienta axe, y también botones demasiado pequeños y páginas que se salen hacia los lados.',
          },
          {
            kind: 'p',
            text: 'Las pruebas automáticas solo encuentran algunos problemas. Vamos a hacer una revisión completa a mano, con el teclado, con lectores de pantalla (VoiceOver y NVDA) y con la pantalla agrandada hasta 400%. Esta página dirá los resultados y la fecha.',
          },
        ],
      },
      {
        id: 'known-problems',
        heading: 'Problemas que ya conocemos',
        blocks: [
          {
            kind: 'list',
            items: [
              'El formulario de cotización puede usar una revisión que detiene programas de mensajes basura (Cloudflare Turnstile). Esa revisión la maneja Cloudflare, no nosotros. Si no lo deja pasar, comuníquese con nosotros de otra forma y le tomamos su pedido.',
              'Nuestra página de Facebook la maneja Facebook, y su accesibilidad no depende de nosotros.',
              'Aquí pondremos lo que encuentre nuestra revisión a mano, con la fecha en que pensamos arreglarlo.',
            ],
          },
        ],
      },
      {
        id: 'other-ways-to-reach-us',
        heading: 'Otras formas de pedir una cotización',
        blocks: [
          { kind: 'p', text: 'Nunca tiene que usar el formulario. Puede comunicarse con nosotros de cualquiera de estas formas:' },
          { kind: 'contact' },
        ],
      },
      {
        id: 'tell-us-about-a-problem',
        heading: 'Avísenos de un problema',
        blocks: [
          {
            kind: 'p',
            text: 'Si algo de este sitio es difícil de usar, por favor avísenos, de cualquiera de las formas de arriba. Díganos en qué página y qué pasó, y cuál es la mejor forma de comunicarnos con usted. Le contestaremos en un plazo de 5 días hábiles, y mientras tanto le ayudaremos con lo que necesite.',
          },
        ],
      },
      {
        id: 'the-standard-we-use',
        heading: 'Las pautas que seguimos',
        blocks: [
          {
            kind: 'p',
            text: 'Seguimos las Pautas de Accesibilidad para el Contenido Web (WCAG) 2.2, nivel AA, del Consorcio World Wide Web (W3C). Estas pautas explican cómo hacer que los sitios web sean más fáciles de usar para personas con discapacidad.',
          },
        ],
      },
    ],
  },
};
