// Fuente única de Ethos Noticias. Para publicar una nota nueva basta con agregar un objeto al inicio de la lista:
// las páginas /noticias y /noticias/[slug] y el sitemap se generan solos. Cada dato debe tener fuente verificable.

export type Bloque =
  | { tipo: 'p'; texto: string }
  | { tipo: 'h2'; texto: string }
  | { tipo: 'lista'; items: string[] }
  | { tipo: 'cita'; texto: string; autor: string }
  | { tipo: 'imagen'; src: string; alt: string; credito?: string; pie?: string; ancho: number; alto: number }
  | { tipo: 'video'; proveedor: 'youtube' | 'vimeo' | 'archivo'; id: string; titulo: string; poster?: string };

export type Noticia = {
  slug: string;
  fecha: string; // AAAA-MM-DD
  actualizada?: string;
  autor?: string;
  categoria: 'Medios' | 'Comunidad' | 'Producto' | 'Equipo';
  titulo: string;
  resumen: string;
  imagen: { src: string; alt: string; credito?: string; ancho: number; alto: number };
  imagenSocial?: string;
  // Reportaje principal: se presenta como portada de revista en /noticias y en la nota.
  destacada?: { sello: string; cifras: { valor: string; texto: string }[] };
  cuerpo: Bloque[];
  fuentes: { texto: string; url: string }[];
};

export const NOTICIAS: Noticia[] = [
  {
    slug: 'alerta-tienda-redes-cobra-y-no-entrega',
    fecha: '2026-11-01',
    categoria: 'Comunidad',
    titulo: '«Me mandó hasta su cédula para que confiara»: denuncian a tienda en redes que cobra y no entrega',
    resumen:
      'Víctimas relatan que pagaron por adelantado a la tienda «Valero & Co» y nunca recibieron nada. Para convencerlas, la vendedora enviaba su cédula, RUC y redes.',
    imagen: {
      src: '/noticias/alerta-valero-sitio-web.webp',
      alt: 'Página web de la tienda Valero & Co con ofertas de relojes de marca.',
      credito: 'Captura de pantalla de una persona afectada',
      ancho: 1600,
      alto: 873,
    },
    cuerpo: [
      {
        tipo: 'p',
        texto:
          'Ethos IA recibió testimonios de personas que aseguran haber sido estafadas por una tienda que se promociona en TikTok, Instagram, WhatsApp y una página web con el nombre «Valero & Co». Todas coinciden en el mismo patrón: transmisiones en vivo con mercadería, precios atractivos, pago completo por adelantado a una cuenta bancaria de persona natural y, al final, ningún producto entregado.',
      },
      { tipo: 'h2', texto: 'Cuentas reportadas por las personas afectadas' },
      {
        tipo: 'lista',
        items: [
          'Página web: sites.google.com/view/valerocompany',
          'Instagram: @valero.ecu',
          'TikTok: @valero.ecu',
          'WhatsApp: +593 98 188 4593',
          'Nombre comercial: Valero & Co / Valero Company',
        ],
      },
      { tipo: 'p', texto: 'No realice pagos a estas cuentas. Si le contactan desde ellas, repórtelas.' },
      { tipo: 'h2', texto: 'Lo que cuentan las víctimas' },
      {
        tipo: 'cita',
        texto:
          'Me contactaron por TikTok y me ofrecieron zapatos Nike, Adidas y Under Armour al por mayor. Me enviaron sus redes sociales y su sitio web, por eso confié. Además, ella misma me mandó su RUC para que confiara. Deposité 3 598 dólares y me estafó.',
        autor: 'Compradora afectada (identidad reservada)',
      },
      {
        tipo: 'cita',
        texto:
          'Vi un en vivo en TikTok, vi la mercadería y me dieron un número de empresa. Escribí y me mandó sus redes sociales; hasta su cédula me mandó por WhatsApp. Por eso confié y deposité 5 673 dólares por dos pacas de ropa original y varias decenas de pares de zapatos deportivos.',
        autor: 'Comprador afectado (identidad reservada)',
      },
      {
        tipo: 'cita',
        texto:
          'Compré un disfraz para Halloween por 50 dólares. Apenas mandé el comprobante me escribieron «muchísimas gracias». Horas después me mandaron la foto de una guía de envío que resultó adulterada. El disfraz nunca llegó.',
        autor: 'Compradora afectada (identidad reservada)',
      },
      { tipo: 'p', texto: 'Según las personas afectadas, decenas de víctimas más se están comunicando para relatar casos similares.' },
      { tipo: 'h2', texto: 'Las «pruebas» que ella misma enviaba para convencer' },
      { tipo: 'p', texto: 'El elemento común en los testimonios es que la vendedora tomaba la iniciativa de enviar documentos para ganar confianza antes del pago:' },
      {
        tipo: 'lista',
        items: [
          'Fotografía de su cédula de identidad, enviada por WhatsApp.',
          'Su número de RUC, para aparentar ser un negocio formal y registrado.',
          'Enlaces a sus perfiles de Instagram y TikTok, con cientos de seguidores y videos de productos.',
          'Una página web con catálogo, precios, tallas y botón de WhatsApp.',
          'Transmisiones en vivo mostrando la mercadería.',
          'En el caso del disfraz, la foto de una guía de envío de una cooperativa de transporte.',
        ],
      },
      {
        tipo: 'p',
        texto:
          'Tener RUC activo, redes con seguidores o una página web no garantiza que una tienda entregue lo que vende. Precisamente por eso se usan como carnada.',
      },
      {
        tipo: 'imagen',
        src: '/noticias/alerta-valero-catalogo.webp',
        alt: 'Catálogo de zapatos de marca en la página web de Valero & Co.',
        credito: 'Captura de pantalla de una persona afectada',
        pie: 'Catálogo de calzado de marca a 80 dólares, con enlaces a Instagram, TikTok y WhatsApp.',
        ancho: 1600,
        alto: 904,
      },
      {
        tipo: 'imagen',
        src: '/noticias/alerta-valero-instagram.webp',
        alt: 'Perfil de Instagram valero.ecu.',
        credito: 'Captura de pantalla de una persona afectada',
        pie: 'Perfil de Instagram @valero.ecu.',
        ancho: 1600,
        alto: 856,
      },
      {
        tipo: 'imagen',
        src: '/noticias/alerta-valero-tiktok.webp',
        alt: 'Perfil de TikTok valero.ecu.',
        credito: 'Captura de pantalla de una persona afectada',
        pie: 'Perfil de TikTok @valero.ecu, donde se hacían transmisiones en vivo.',
        ancho: 1600,
        alto: 898,
      },
      { tipo: 'h2', texto: 'La guía de envío que se delató sola' },
      {
        tipo: 'lista',
        items: [
          'El encabezado nombra a una cooperativa, pero la cláusula del pie libera de responsabilidad a otra cooperativa distinta.',
          'El RUC impreso empieza con 18, código de Tungurahua, que no corresponde a la cooperativa del encabezado.',
          'La clave de acceso termina en la secuencia «12345678», algo que el sistema de facturación electrónica no genera.',
          'El valor declarado del contenido es de 0,00 dólares.',
        ],
      },
      { tipo: 'h2', texto: '¡No se deje engañar!' },
      {
        tipo: 'lista',
        items: [
          'Que le envíen una cédula, un RUC o una transmisión en vivo no prueba que la tienda sea legítima.',
          'No transfiera por adelantado a cuentas de personas naturales. Prefiera el pago contra entrega o plataformas con protección al comprador.',
          'Busque el nombre de la tienda y su número de WhatsApp en redes antes de comprar: muchas víctimas publican sus experiencias.',
          'Verifique la guía llamando directamente a la cooperativa, con un número obtenido por su cuenta.',
          'Desconfíe de precios muy por debajo del mercado en productos de marca.',
        ],
      },
      { tipo: 'h2', texto: 'Si ya cayó, actúe de inmediato' },
      {
        tipo: 'lista',
        items: [
          'Guarde todo: chats, comprobante de transferencia, guía y enlaces de los perfiles. No borre nada.',
          'Reporte la transferencia a su banco el mismo día.',
          'Presente la denuncia en el Servicio de Atención Integral (SAI) de la Fiscalía con su cédula. Es gratuito y no necesita abogado.',
          'Reporte los perfiles en WhatsApp, TikTok e Instagram para que otras personas no caigan.',
        ],
      },
      { tipo: 'p', texto: 'Comparta esta alerta con su familia y sus amistades. La mejor protección es la información.' },
    ],
    fuentes: [
      { texto: 'Página web reportada: Valero & Co (Google Sites)', url: 'https://sites.google.com/view/valerocompany/p%C3%A1gina-principal' },
      { texto: 'Perfil de Instagram reportado: @valero.ecu', url: 'https://www.instagram.com/valero.ecu' },
      { texto: 'Perfil de TikTok reportado: @valero.ecu', url: 'https://www.tiktok.com/@valero.ecu' },
    ],
  },
  {
    slug: 'vicmar-prediccion-abandono-universitario-ia-conversacional',
    fecha: '2026-10-30',
    autor: 'Marlon Pérez y Víctor Lluilema',
    categoria: 'Producto',
    titulo: 'Anticipar el abandono universitario ya es técnicamente viable en Ecuador: VicMar y la decisión que ahora corresponde a las autoridades',
    resumen:
      'Un sistema de alerta temprana desarrollado por Marlon Pérez y Víctor Lluilema en la UNEMI, aprobado con calificación sobresaliente, identifica con antelación a los estudiantes en riesgo de abandono y explica cada alerta. Su existencia desplaza la pregunta del terreno técnico al de la gobernanza pública: quién lo adopta, con qué datos y bajo qué reglas.',
    imagen: {
      src: '/noticias/vicmar-portada-revista.webp',
      alt: 'Portada estilo revista de Ethos Noticias con Marlon Pérez: «La IA que anticipa el abandono universitario», VicMar, de Marlon Pérez y Víctor Lluilema.',
      ancho: 1200,
      alto: 1500,
    },
    imagenSocial: '/noticias/vicmar-og-v2.jpg',
    destacada: {
      sello: 'Reportaje principal',
      cifras: [
        { valor: '21,51 %', texto: 'deserción de primer año en Ecuador (CES, 2023)' },
        { valor: 'USD 9,8 M', texto: 'al año por cada punto de abandono evitado (estimación propia)' },
        { valor: '0,828', texto: 'ROC-AUC del modelo LightGBM elegido' },
        { valor: '91,3 %', texto: 'de abandonos detectados en validación prospectiva' },
      ],
    },
    cuerpo: [
      {
        tipo: 'p',
        texto:
          'Durante años, la deserción universitaria en el Ecuador se ha discutido como un dato que se constata al cierre de cada periodo: se cuenta a quienes se fueron, no a quienes estaban por irse. VicMar, el trabajo de titulación de Marlon Pérez y Víctor Lluilema en Ingeniería en Tecnologías de la Información de la Universidad Estatal de Milagro (UNEMI), propone invertir ese orden. El sistema estima, periodo a periodo, la probabilidad de abandono de cada estudiante, expone los factores que sostienen cada estimación y pone el resultado al alcance de quienes pueden intervenir. El tribunal lo aprobó con la máxima calificación y con felicitaciones, y el proyecto fue presentado en el programa Radar Económico de la UNEMI.',
      },
      {
        tipo: 'imagen',
        src: '/noticias/vicmar-consulta-conversacional.webp',
        alt: 'Pantalla de VicMar respondiendo en español la pregunta «¿Qué carreras tienen más estudiantes en riesgo?» con un gráfico de barras. Datos sintéticos.',
        credito: 'Captura de VicMar con datos sintéticos',
        pie: 'Una autoridad formula la pregunta en español; el sistema responde con datos y su gráfico.',
        ancho: 1600,
        alto: 1000,
      },
      { tipo: 'h2', texto: 'La magnitud del problema' },
      {
        tipo: 'p',
        texto:
          'Según el Plan de Desarrollo del Sistema de Educación Superior del Consejo de Educación Superior (CES), la deserción de primer año en el país fue de 21,51 % en 2023, con una meta oficial de 17,99 %. El mismo documento registra una proforma de USD 979,9 millones para las 31 universidades públicas en 2025 y recomienda expresamente el monitoreo temprano de alertas en los primeros ciclos. La Ley Orgánica de Educación Superior, por su parte, incorpora la tasa de retención en la fórmula de distribución de recursos: la permanencia estudiantil no es solo un indicador académico, sino una variable presupuestaria.',
      },
      {
        tipo: 'p',
        texto:
          'Con esas cifras, una estimación propia sitúa en torno a USD 210 millones anuales el presupuesto público asociado a los cupos que se pierden en primer año, y en cerca de USD 9,8 millones el valor de cada punto porcentual de abandono evitado. La literatura regional muestra que el fenómeno puede ser aún mayor en algunas instituciones: un estudio publicado en Frontiers in Education reportó un abandono de 44,9 % en una universidad privada ecuatoriana. Detrás de cada punto hay trayectorias interrumpidas y hogares que pierden lo invertido.',
      },
      { tipo: 'h2', texto: 'Diseño del estudio' },
      {
        tipo: 'p',
        texto:
          'El sistema se evaluó sobre dos fuentes: UNEMI_PRUEBAS, un conjunto sintético que reproduce la estructura de la información institucional sin exponer datos personales, y OULAD, una base pública con registros reales de la Open University del Reino Unido. Para evitar la fuga de información entre pasado y futuro, los periodos más recientes se reservaron como prueba temporal, y la comparación de modelos se hizo con validación cruzada de cinco pliegues agrupada por estudiante, de modo que un mismo alumno nunca aparece a la vez en entrenamiento y validación.',
      },
      {
        tipo: 'p',
        texto:
          'Se compararon cuatro candidatos: regresión logística, Random Forest con pesos por clase, Random Forest con sobremuestreo SMOTE y LightGBM optimizado con Optuna. LightGBM obtuvo el mayor ROC-AUC en ambas instituciones (0,828 en UNEMI_PRUEBAS y 0,804 en OULAD). Un hallazgo metodológico relevante es que el sobremuestreo no superó a la ponderación por clase. Las probabilidades se calibraron con el escalado de Platt, de manera que un 30 % de riesgo pueda leerse efectivamente como tal.',
      },
      { tipo: 'h2', texto: 'Resultados' },
      {
        tipo: 'lista',
        items: [
          'En los periodos reservados, que el modelo no vio durante el entrenamiento, el ROC-AUC fue de 0,829 en UNEMI_PRUEBAS y de 0,768 en OULAD, por encima del criterio de aceptación de 0,75.',
          'El área bajo la curva de precisión-recall multiplicó por 7,1 y por 3,4, respectivamente, lo que se obtendría con una lista al azar.',
          'Con el umbral de alerta media, el sistema identificó al 78,1 % de los abandonos en UNEMI_PRUEBAS y al 78,7 % en OULAD; en una validación prospectiva sobre un periodo posterior, detectó al 91,3 % de quienes efectivamente abandonaron.',
          'La calibración redujo el puntaje de Brier de 0,134 a 0,045, lo que hace las probabilidades utilizables para planificar recursos.',
          'En términos de gestión: revisar al 20 % de estudiantes con mayor riesgo permite alcanzar al 67,9 % de quienes abandonarán en UNEMI_PRUEBAS y al 55,4 % en OULAD.',
        ],
      },
      {
        tipo: 'imagen',
        src: '/noticias/vicmar-ficha-riesgo.webp',
        alt: 'Ficha de un estudiante en VicMar con probabilidad de riesgo de 75,1 % y los factores que explican la alerta. Datos sintéticos.',
        credito: 'Captura de VicMar con datos sintéticos',
        pie: 'Cada alerta se acompaña de los factores que más pesan en el riesgo del estudiante (SHAP).',
        ancho: 1600,
        alto: 1000,
      },
      { tipo: 'h2', texto: 'De la predicción a la gobernanza de datos' },
      {
        tipo: 'p',
        texto:
          'La contribución que distingue a VicMar de buena parte de la literatura no es solo predictiva, sino institucional. La mayoría de los modelos de abandono publicados permanece en cuadernos de Jupyter o Google Colab, accesibles únicamente a especialistas. VicMar los traslada a la operación: una autoridad o el equipo de bienestar estudiantil formula su pregunta en español y obtiene la respuesta, con su gráfico, desde el celular o la computadora. En las pruebas, la consulta conversacional respondió las 52 preguntas del conjunto de evaluación, con una mediana de 77 milisegundos, y bloqueó las 8 preguntas maliciosas diseñadas para intentar modificar datos.',
      },
      {
        tipo: 'lista',
        items: [
          'Explicabilidad: cada alerta se descompone en sus factores con valores SHAP, lo que permite auditar por qué el sistema señala a un estudiante.',
          'Trazabilidad: cada entrenamiento queda registrado en MLflow con 27 parámetros y 33 métricas; ante cualquier alerta puede reconstruirse con qué datos y con qué configuración se produjo.',
          'Vigilancia: el índice de estabilidad poblacional (PSI) detecta cuándo los datos cambian lo suficiente como para exigir un reentrenamiento.',
          'Mínimo privilegio y protección de datos: la cédula se muestra enmascarada, cada operación usa una cuenta con un único permiso y la consulta en lenguaje natural solo puede leer.',
          'Supervisión humana: el sistema alerta y explica; la decisión de intervenir corresponde siempre a una persona.',
        ],
      },
      {
        tipo: 'cita',
        texto: 'Un modelo que solo entiende un especialista no cambia nada; uno que puede consultar cualquier director a tiempo sí.',
        autor: 'Marlon Pérez y Víctor Lluilema, autores de VicMar',
      },
      { tipo: 'h2', texto: 'Limitaciones' },
      {
        tipo: 'p',
        texto:
          'Los resultados en el contexto ecuatoriano provienen de un conjunto sintético, y los datos reales corresponden a una institución británica de educación a distancia. El desempeño con registros institucionales reales del Ecuador debe verificarse en una implementación piloto, con los controles de la Ley Orgánica de Protección de Datos Personales. Esa verificación no es un obstáculo técnico: es precisamente el paso que requiere una decisión institucional.',
      },
      { tipo: 'h2', texto: 'Implicaciones para la política pública' },
      {
        tipo: 'p',
        texto:
          'El caso plantea una cuestión que excede el ámbito de un trabajo de titulación. El Estado se fijó una meta de reducción de la deserción, recomienda en su propio plan el monitoreo temprano de alertas y vincula la retención con la asignación de recursos. Las universidades ya disponen de los datos necesarios. Y existe ahora, construida en una universidad pública y evaluada con rigor, una herramienta que convierte esos datos en alertas explicables y auditables. Cuando la viabilidad técnica está demostrada, la ausencia de adopción deja de ser una limitación tecnológica y pasa a ser una decisión de gobernanza.',
      },
      {
        tipo: 'p',
        texto:
          'Corresponde, por tanto, preguntarse si no es responsabilidad del CES, de la SENESCYT y de los rectores de las instituciones de educación superior acoger este tipo de sistemas, someterlos a pilotos con datos reales y, de confirmarse su desempeño, incorporarlos a la gestión de la permanencia estudiantil. Cada periodo académico sin alertas tempranas es un periodo en el que la deserción vuelve a medirse cuando ya no hay nada que hacer.',
      },
      {
        tipo: 'p',
        texto:
          'El código de VicMar es abierto y está publicado en GitHub. Ethos IA pone esta experiencia a disposición de las instituciones de educación superior que decidan actuar antes de que sus estudiantes se vayan.',
      },
    ],
    fuentes: [
      { texto: 'CES, Plan de Desarrollo del Sistema de Educación Superior 2025 (deserción de primer año, proforma y recomendación de alertas tempranas)', url: 'https://www.ces.gob.ec/' },
      { texto: 'UNEMI, Informe de Rendición de Cuentas 2025 (presupuesto devengado y estudiantes de grado)', url: 'https://www.unemi.edu.ec/' },
      { texto: 'Núñez-Naranjo, A. F. (2024). Frontiers in Education, 9, 1444534', url: 'https://doi.org/10.3389/feduc.2024.1444534' },
      { texto: 'Repositorio público de VicMar en GitHub', url: 'https://github.com/Vm199524/PROYECTO-TITULACION-MARLON-VICTOR-UNEMI' },
    ],
  },
  {
    slug: 'ethos-ia-academia-metodologias-abiertas-cualquier-ia',
    fecha: '2026-10-30',
    categoria: 'Producto',
    titulo: 'Ethos IA Academia: 75 metodologías académicas abiertas para trabajar con cualquier inteligencia artificial',
    resumen:
      'Ethos IA publica en código abierto cinco paquetes para investigación científica, tesis de TI, Economía, prácticas de laboratorio y creación de empresas, compatibles con Claude, GPT, Gemini o modelos locales.',
    imagen: {
      src: '/noticias/ethos-ia-academia-2026.webp',
      alt: 'Portada de Ethos IA Academia: 75 metodologías, cinco áreas, compatible con Claude, GPT, Gemini, Ollama y MCP, licencia MIT.',
      ancho: 1600,
      alto: 900,
    },
    imagenSocial: '/noticias/ethos-ia-academia-2026-og.jpg',
    cuerpo: [
      {
        tipo: 'p',
        texto:
          'Ethos IA, la marca de ETHOSLAB S.A.S., liberó Ethos IA Academia, un kit gratuito y de código abierto con 75 metodologías para que estudiantes, docentes e investigadores trabajen con inteligencia artificial sin perder el rigor académico ni la autoría de su trabajo. La iniciativa es impulsada por el Gerente General de la empresa, Marlon Pérez, y se publica con licencia MIT.',
      },
      { tipo: 'h2', texto: 'Funciona con el modelo que cada persona elija' },
      {
        tipo: 'p',
        texto:
          'El kit no depende de un proveedor. Se apoya en dos estándares abiertos: el Model Context Protocol (MCP), que expone las metodologías y las herramientas de búsqueda de literatura a clientes como Claude Code, Claude Desktop, Goose, Cline o Continue, y las skills, archivos de texto que leen por igual las personas y los agentes. Así se puede usar con Claude, GPT, Gemini o un modelo local con Ollama.',
      },
      { tipo: 'h2', texto: 'Cinco paquetes, de la idea a la entrega' },
      {
        tipo: 'lista',
        items: [
          'Investigación científica: revisión sistemática PRISMA 2020 con Scopus, OpenAlex y Unpaywall, las cuatro matrices de revisión y redacción en APA 7.',
          'Proyecto de titulación de TI: trabajos previos, requerimientos, decisiones de arquitectura, UML, documento, video técnico y sustentación.',
          'Economía: consigna y rúbrica, literatura por áreas JEL, matriz de consistencia, ejercicios con ecuaciones de Word y datos de Ecuador.',
          'Prácticas de laboratorio de TI: mediciones de red, cifrado, Docker, evidencias e informe en Word sobre la plantilla oficial.',
          'Creación de empresa: constitución de una S.A.S. en Ecuador, marca, balance inicial, gobierno societario, sitio web y equipo.',
        ],
      },
      { tipo: 'h2', texto: 'Tres principios' },
      {
        tipo: 'lista',
        items: [
          'Solo fuentes académicas: artículos con DOI leídos en texto completo, y cada cifra verificada antes de citarla.',
          'La IA no es autora: el kit incluye una revisión de rastros de IA y un anexo de declaración de uso; la responsabilidad es de quien firma el trabajo.',
          'Las claves quedan en el equipo del usuario: las de Scopus y las del modelo nunca salen de su computadora, y no hay telemetría.',
        ],
      },
      {
        tipo: 'p',
        texto:
          'En Windows, un instalador prepara Python, pide de forma opcional la clave de Scopus y registra el kit en el cliente de IA. En Claude Code se instala con el comando /plugin marketplace add IngMarlonPerez/ethos-ia-academia. Las instrucciones completas están en ethosia.tech/academia.',
      },
      {
        tipo: 'cita',
        texto: 'La inteligencia artificial debe ayudar a investigar mejor, no a firmar por nosotros.',
        autor: 'Ethos IA',
      },
    ],
    fuentes: [
      { texto: 'Repositorio de Ethos IA Academia en GitHub', url: 'https://github.com/IngMarlonPerez/ethos-ia-academia' },
      { texto: 'Página de Ethos IA Academia', url: 'https://www.ethosia.tech/academia' },
    ],
  },
  {
    slug: 'radar-economico-unemi-inteligencia-artificial-con-proposito',
    fecha: '2026-10-30',
    categoria: 'Medios',
    titulo: 'Nuestro Gerente General, invitado a Radar Económico del Sistema Integrado de Medios de la UNEMI',
    resumen:
      'Marlon Pérez conversó sobre inteligencia artificial con propósito: tecnología, datos y emprendimiento para transformar negocios y comunidades.',
    imagen: {
      src: '/noticias/radar-economico-unemi-2026.webp',
      alt: 'Afiche de Radar Económico: tema «Inteligencia artificial con propósito», invitado Marlon David Pérez Almachi, conduce Andrea Sánchez, viernes 30 de octubre a las 11h00, transmitido por YouTube y el Sistema Integrado de Medios de la UNEMI.',
      ancho: 1136,
      alto: 1408,
    },
    imagenSocial: '/noticias/radar-economico-unemi-2026-og.jpg',
    cuerpo: [
      {
        tipo: 'p',
        texto:
          'Marlon David Pérez Almachi, Gerente General y cofundador de Ethos IA, fue invitado al programa Radar Económico del Sistema Integrado de Medios (SIM) de la Universidad Estatal de Milagro (UNEMI). La emisión se realizó el viernes 30 de octubre de 2026 a las 11h00, con la conducción de Andrea Sánchez, y se transmitió por YouTube y por los canales del SIM y de unemiPlay.',
      },
      {
        tipo: 'p',
        texto:
          'El tema del programa fue «Inteligencia artificial con propósito: tecnología, datos y emprendimiento para transformar negocios y comunidades». La conversación abordó cómo un proyecto universitario se convierte en una empresa de tecnología y qué puede hacer hoy una mipyme para aprovechar la inteligencia artificial de forma responsable.',
      },
      { tipo: 'h2', texto: 'Cuatro ideas para emprendedores y mipymes' },
      {
        tipo: 'lista',
        items: [
          'La inteligencia artificial es accesible: muchas herramientas son gratuitas o de bajo costo, y conviene empezar por un solo problema concreto y medir el resultado.',
          'Sin ética y sin protección de datos, la tecnología no es sostenible: usar solo la información necesaria, protegerla y dejar la última decisión en manos de una persona.',
          'Los proyectos universitarios pueden tener impacto real cuando se diseñan para funcionar todos los días, con seguridad y pensando en quien los usa.',
          'La formación continua es la clave para aprovechar la transformación digital.',
        ],
      },
      {
        tipo: 'cita',
        texto:
          'Emprender mientras estudiaba fue aprovechar el mejor laboratorio que existe: la universidad.',
        autor: 'Marlon Pérez, Gerente General de Ethos IA',
      },
      {
        tipo: 'p',
        texto:
          'Ethos IA agradece al Sistema Integrado de Medios y a la carrera de Economía de la UNEMI por abrir este espacio de diálogo entre la academia, el emprendimiento y la comunidad.',
      },
    ],
    fuentes: [{ texto: 'Publicación oficial del programa', url: 'https://www.facebook.com/share/p/1CEYfgG8UC/' }],
  },
];

export const noticiaPorSlug = (slug: string) => NOTICIAS.find((n) => n.slug === slug);

export const fechaLarga = (iso: string) =>
  new Date(`${iso}T12:00:00`).toLocaleDateString('es-EC', { day: 'numeric', month: 'long', year: 'numeric' });
