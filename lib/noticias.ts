// Fuente única de Ethos Noticias. Para publicar una nota nueva basta con agregar un objeto al inicio de la lista:
// las páginas /noticias y /noticias/[slug] y el sitemap se generan solos. Cada dato debe tener fuente verificable.

export type Bloque =
  | { tipo: 'p'; texto: string }
  | { tipo: 'h2'; texto: string }
  | { tipo: 'lista'; items: string[] }
  | { tipo: 'cita'; texto: string; autor: string }
  | { tipo: 'imagen'; src: string; alt: string; credito?: string; pie?: string; ancho: number; alto: number }
  | { tipo: 'animacion'; src: string; poster: string; alt: string; credito?: string; pie?: string; ancho: number; alto: number }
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
  /** Redes del autor principal, se muestran como iconos en la ficha del reportaje. */
  autorRedes?: { nombre: string; perfil?: string; redes: { red: 'github' | 'linkedin' | 'facebook'; url: string }[] };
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
      src: '/noticias/vicmar-portada-revista-v2.webp',
      alt: 'Portada estilo revista ETHOS, edición diciembre 2026, con Marlon Pérez: «La IA que anticipa el abandono universitario», VicMar, de Marlon Pérez y Víctor Lluilema, tesis sobresaliente con felicitaciones del tribunal.',
      ancho: 1080,
      alto: 1350,
    },
    imagenSocial: '/noticias/vicmar-og-v2.jpg',
    autorRedes: {
      nombre: 'Marlon Pérez',
      perfil: '/equipo/marlon-perez',
      redes: [
        { red: 'linkedin', url: 'https://www.linkedin.com/in/marlon-p%C3%A9rez-06ab32303/' },
        { red: 'github', url: 'https://github.com/IngMarlonPerez' },
        { red: 'facebook', url: 'https://www.facebook.com/IngMarlonPerez2026/' },
      ],
    },
    destacada: {
      sello: 'Reportaje principal',
      cifras: [
        { valor: '21,51 %', texto: 'deserción de primer año en Ecuador (CES, 2023)' },
        { valor: 'USD 9,8 M', texto: 'al año por cada punto de abandono evitado (estimación propia)' },
        { valor: '0,828', texto: 'capacidad de distinguir quién abandona (área bajo la curva ROC)' },
        { valor: '91,3 %', texto: 'de los abandonos detectados en la validación prospectiva' },
      ],
    },
    cuerpo: [
      {
        tipo: 'p',
        texto:
          'Durante décadas, la deserción universitaria en el Ecuador se ha tratado como una cifra que se constata al cierre de cada periodo académico: se cuenta a quienes ya se fueron, cuando nada puede hacerse por ellos. Un trabajo desarrollado en la Universidad Estatal de Milagro (UNEMI) propone invertir esa lógica. VicMar, el proyecto de titulación de Marlon Pérez y Víctor Lluilema en Ingeniería en Tecnologías de la Información, es un sistema de alerta temprana que estima, periodo a periodo, la probabilidad de que cada estudiante abandone sus estudios, explica las razones de esa estimación y la pone en manos de quienes pueden intervenir a tiempo. El tribunal evaluador lo aprobó con la máxima calificación, sobresaliente, y con una felicitación expresa a sus autores; el proyecto fue presentado además en el programa Radar Económico de la UNEMI.',
      },
      {
        tipo: 'p',
        texto:
          'La relevancia del trabajo no reside únicamente en su solvencia técnica. Reside en que demuestra, con evidencia medible, que una herramienta de este tipo puede construirse con recursos propios dentro de una universidad pública ecuatoriana. Esa demostración traslada la discusión desde el terreno de la tecnología hacia el de las decisiones institucionales y de política pública.',
      },
      {
        tipo: 'imagen',
        src: '/noticias/vicmar-consulta-conversacional.webp',
        alt: 'Pantalla de VicMar respondiendo en español la pregunta «¿Qué carreras tienen más estudiantes en riesgo?» con un gráfico de barras. Datos sintéticos.',
        credito: 'Captura de VicMar con datos sintéticos',
        pie: 'Una autoridad formula su pregunta en español y el sistema responde con los datos y su gráfico.',
        ancho: 1600,
        alto: 1000,
      },
      {
        tipo: 'video',
        proveedor: 'youtube',
        id: 'J7-BAepBPe8',
        titulo: 'Dos estudiantes de UNEMI crean un sistema que anticipa el abandono universitario con LightGBM',
      },
      { tipo: 'h2', texto: 'Un problema que se mide en millones de dólares' },
      {
        tipo: 'p',
        texto:
          'De acuerdo con el Plan de Desarrollo del Sistema de Educación Superior del Consejo de Educación Superior (CES), el 21,51 % de los estudiantes ecuatorianos abandonó la universidad durante su primer año en 2023. La meta oficial es reducir esa proporción al 17,99 %. El mismo plan registra una proforma presupuestaria de 979,9 millones de dólares para las 31 universidades públicas en 2025 y recomienda, de manera expresa, el monitoreo temprano de alertas durante los primeros ciclos. La Ley Orgánica de Educación Superior (LOES), por su parte, incluye la tasa de retención estudiantil en la fórmula con la que el Estado distribuye los recursos entre las universidades. La permanencia de los estudiantes, por tanto, no es solo un indicador académico: es una variable que incide directamente en el financiamiento público.',
      },
      {
        tipo: 'p',
        texto:
          'Una estimación elaborada por Ethos IA a partir de esas cifras sitúa en alrededor de 210 millones de dólares anuales el presupuesto público asociado a los cupos que se pierden durante el primer año, y en cerca de 9,8 millones de dólares el valor de cada punto porcentual de abandono que se logre evitar. En algunas instituciones el fenómeno es todavía mayor: un estudio publicado en la revista científica Frontiers in Education documentó que el 44,9 % de los estudiantes de una universidad privada ecuatoriana abandonó sus estudios. Más allá del costo fiscal, cada punto de esas estadísticas representa una trayectoria interrumpida y una familia que pierde el esfuerzo invertido.',
      },
      { tipo: 'h2', texto: 'Cómo se construyó y se puso a prueba' },
      {
        tipo: 'p',
        texto:
          'Para saber si un sistema predictivo funciona no basta con comprobar que acierta sobre los mismos datos con los que aprendió; es necesario someterlo a casos que nunca ha visto. Los autores lo evaluaron en dos escenarios complementarios. El primero, denominado UNEMI_PRUEBAS, es un conjunto de datos sintéticos: registros generados por computadora que reproducen la estructura de la información de una universidad ecuatoriana, con sus carreras, periodos, asistencias y calificaciones, sin corresponder a ningún estudiante real. Este recurso permite desarrollar y validar el sistema sin exponer información personal. El segundo es el Open University Learning Analytics Dataset (OULAD), una base de datos pública con registros reales y anonimizados de miles de estudiantes de la Open University del Reino Unido, que la comunidad científica internacional emplea como referencia para estudios sobre abandono estudiantil.',
      },
      {
        tipo: 'p',
        texto:
          'El diseño experimental reproduce las condiciones de uso real. Los periodos académicos más recientes se apartaron desde el inicio y el sistema no tuvo acceso a ellos durante su aprendizaje, de modo que funcionaron como un examen final sobre el futuro. Con los periodos anteriores se aplicó una validación cruzada, un procedimiento que divide los datos en cinco partes, entrena el modelo con cuatro de ellas y lo evalúa con la quinta, rotando hasta que cada parte ha servido como prueba. La división se realizó por estudiante, de forma que una misma persona nunca apareciera simultáneamente entre los datos de aprendizaje y los de evaluación. Este cuidado evita un error frecuente en la literatura, que consiste en que el modelo reconozca a estudiantes que ya ha visto y, con ello, aparente un desempeño superior al real.',
      },
      {
        tipo: 'p',
        texto:
          'Sobre esa base se compararon cuatro métodos de aprendizaje automático, es decir, técnicas mediante las cuales una computadora identifica patrones a partir de casos anteriores para estimar lo que ocurrirá en casos nuevos. El primero fue la regresión logística, un modelo estadístico clásico que calcula la probabilidad de un evento a partir de la combinación ponderada de varios factores. El segundo y el tercero fueron variantes de Random Forest («bosque aleatorio»), un método que construye cientos de árboles de decisión, cada uno con una porción distinta de los datos, y combina sus respuestas como si se tratara de una votación. Como quienes abandonan son minoría, una de esas variantes otorgó mayor peso a los casos de abandono durante el aprendizaje, y la otra aplicó SMOTE (Synthetic Minority Over-sampling Technique), una técnica que genera casos artificiales del grupo minoritario para equilibrar las proporciones.',
      },
      {
        tipo: 'p',
        texto:
          'El cuarto método, y el que finalmente resultó elegido, fue LightGBM (Light Gradient Boosting Machine), un algoritmo desarrollado por Microsoft que pertenece a la familia del potenciamiento por gradiente. A diferencia del bosque aleatorio, que construye sus árboles de manera independiente, LightGBM los construye en secuencia: cada nuevo árbol se concentra en corregir los errores que cometieron los anteriores, de modo que el conjunto mejora paso a paso. Sus parámetros de configuración, como la profundidad de los árboles o la velocidad de aprendizaje, se ajustaron con Optuna, una herramienta de optimización que explora de forma automática y eficiente miles de combinaciones posibles. LightGBM obtuvo el mejor desempeño en ambas instituciones. La comparación arrojó, además, un hallazgo de interés metodológico: generar casos artificiales con SMOTE no mejoró los resultados frente a la alternativa más sencilla de asignar mayor peso a los casos de abandono.',
      },
      {
        tipo: 'animacion',
        src: '/noticias/vicmar-anim-arboles.mp4',
        poster: '/noticias/vicmar-anim-arboles.webp',
        alt: 'Animación: cinco árboles de decisión suman correcciones sucesivas al riesgo de un estudiante sintético hasta 72 %, que la calibración de Platt ajusta a 75,1 %, con sus factores SHAP.',
        credito: 'Ethos IA a partir del código fuente de VicMar, con datos sintéticos',
        pie: 'Así aprende LightGBM: cada árbol corrige el error de los anteriores y la suma da el riesgo, que luego se calibra y se explica.',
        ancho: 1600,
        alto: 900,
      },
      { tipo: 'h2', texto: 'Qué tan bien anticipa el abandono' },
      {
        tipo: 'p',
        texto:
          'La medida más utilizada para evaluar este tipo de sistemas es el área bajo la curva ROC (ROC-AUC, por sus siglas en inglés, Receiver Operating Characteristic – Area Under the Curve). Su interpretación es intuitiva: si se elige al azar a un estudiante que abandonó y a otro que continuó, el ROC-AUC indica la probabilidad de que el sistema asigne un riesgo mayor al primero. Un valor de 0,5 equivale a decidir lanzando una moneda; un valor de 1,0 representaría un acierto perfecto. En los periodos que el sistema nunca vio durante su aprendizaje, VicMar alcanzó 0,829 con los datos de UNEMI_PRUEBAS y 0,768 con los datos reales de la Open University, ambos por encima del criterio de aceptación de 0,75 fijado antes de iniciar la evaluación.',
      },
      {
        tipo: 'p',
        texto:
          'Dado que los estudiantes que abandonan constituyen una minoría, los autores emplearon también una medida más exigente: el área bajo la curva de precisión y sensibilidad (PR-AUC, Precision-Recall – Area Under the Curve). La precisión indica qué proporción de las alertas emitidas corresponde efectivamente a estudiantes que abandonan; la sensibilidad indica qué proporción de quienes abandonan fue detectada. Con este criterio, el sistema resultó 7,1 veces más eficaz que una lista elaborada al azar en UNEMI_PRUEBAS y 3,4 veces más eficaz en la Open University. En términos concretos, con el umbral de alerta media identificó al 78,1 % y al 78,7 % de los estudiantes que efectivamente abandonaron en cada escenario. En una validación prospectiva, aplicada sobre un periodo posterior como si el sistema ya estuviera en funcionamiento, detectó al 91,3 % de ellos.',
      },
      {
        tipo: 'p',
        texto:
          'Para una autoridad universitaria no basta con saber quién está en riesgo; necesita saber cuánto riesgo existe para asignar recursos con criterio. Por ello, las probabilidades se calibraron mediante el escalado de Platt, un ajuste estadístico que garantiza que un riesgo anunciado del 30 % signifique, efectivamente, que alrededor de tres de cada diez estudiantes en esa situación terminarán abandonando. La calidad de esa calibración se mide con el puntaje de Brier, que calcula la distancia promedio entre la probabilidad que el sistema anuncia y lo que finalmente ocurre: cuanto más cercano a cero, más confiable es el pronóstico. Tras la calibración, el puntaje se redujo de 0,134 a 0,045. Trasladado a la gestión, el resultado es directo: si una universidad concentra sus tutorías y acompañamiento en el 20 % de estudiantes con mayor riesgo estimado, alcanza al 67,9 % de quienes iban a abandonar en UNEMI_PRUEBAS y al 55,4 % en la Open University.',
      },
      {
        tipo: 'imagen',
        src: '/noticias/vicmar-ficha-riesgo.webp',
        alt: 'Ficha de un estudiante en VicMar con probabilidad de riesgo de 75,1 % y los factores que explican la alerta. Datos sintéticos.',
        credito: 'Captura de VicMar con datos sintéticos',
        pie: 'Cada alerta se acompaña de los factores que más contribuyen al riesgo del estudiante, calculados con el método SHAP.',
        ancho: 1600,
        alto: 1000,
      },
      { tipo: 'h2', texto: 'La arquitectura del sistema' },
      {
        tipo: 'p',
        texto:
          'VicMar está organizado como una arquitectura cliente-servidor desacoplada, un diseño en el que la interfaz que ve el usuario y la lógica que procesa los datos funcionan como piezas independientes que se comunican a través de un contrato bien definido. Para describirla con precisión se emplea UML (Unified Modeling Language, lenguaje unificado de modelado), el estándar internacional con el que la ingeniería de software documenta los sistemas. Cada uno de los cuatro diagramas siguientes responde a una pregunta distinta: dónde se ejecuta cada pieza, cómo se relacionan entre sí, qué ocurre cuando alguien hace una consulta y cómo se organizan los datos. Antes de entrar en cada uno, la vista de conjunto reúne todo el sistema en una sola lámina.',
      },
      {
        tipo: 'p',
        texto:
          'Esa vista general se lee de arriba abajo. Los usuarios, según su rol (autoridades, bienestar estudiantil y administración de tecnologías de la información), acceden desde el navegador a una aplicación web que nunca toca directamente la base de datos. Toda petición pasa por un servidor de aplicaciones que expone 27 operaciones y verifica la identidad de quien consulta mediante un token JWT (JSON Web Token, una credencial firmada digitalmente). Dentro de ese servidor conviven tres componentes: uno transversal de configuración, seguridad, auditoría y privacidad; otro de analítica predictiva, donde residen el modelo LightGBM, su calibración y sus explicaciones; y un tercero de consulta conversacional, que traduce preguntas en español a consultas de base de datos en seis pasos controlados. Los datos viven en un almacén académico en SQL Server con esquema en estrella, al que el servidor se conecta de forma cifrada. Los cinco números en círculo señalan dónde se aplica cada control de gobernanza: mínimo privilegio, aislamiento por institución, auditoría, explicabilidad y supervisión humana.',
      },
      {
        tipo: 'animacion',
        src: '/noticias/vicmar-uml-arquitectura.mp4',
        poster: '/noticias/vicmar-uml-arquitectura.webp',
        alt: 'Diagrama UML de despliegue y componentes con la arquitectura completa de VicMar: usuarios por rol, navegador, servidor de aplicaciones con sus tres componentes, proveedores de IA, base de datos SQL Server, Metabase en Docker, procesos por lotes, fuentes de datos y controles de gobernanza.',
        credito: 'Diagrama UML elaborado por Ethos IA a partir del código fuente de VicMar',
        pie: 'Vista de conjunto de VicMar: el pulso naranja sigue una consulta desde la autoridad hasta la base de datos y de regreso; el pulso verde, la carga de datos por lotes. Cada caja se enciende al recibirla y los números en círculo marcan los controles de gobernanza que actúan en ese punto.',
        ancho: 3200,
        alto: 3120,
      },
      {
        tipo: 'p',
        texto:
          'El diagrama de despliegue muestra la infraestructura física y lógica. En el equipo del usuario, sea un teléfono o una computadora, se ejecuta una aplicación web construida con React y TypeScript que nunca accede directamente a la base de datos. Toda solicitud viaja cifrada mediante HTTPS hacia el servidor de aplicaciones, donde una interfaz de programación (API REST) desarrollada con FastAPI expone 27 operaciones y verifica en cada una la identidad del usuario con un token JWT (JSON Web Token). Ese servidor se comunica con SQL Server 2022 por un canal ODBC cifrado, consulta a los proveedores de inteligencia artificial solo para proponer consultas, y comparte los datos con Metabase, una herramienta de tableros que se ejecuta en un contenedor Docker.',
      },
      {
        tipo: 'imagen',
        src: '/noticias/vicmar-uml-despliegue.webp',
        alt: 'Diagrama UML de despliegue de VicMar: equipo del usuario con la aplicación web, servidor de aplicaciones con la API FastAPI, el modelo predictivo, MLflow y los procesos por lotes, servidor de base de datos SQL Server 2022, proveedores de IA en la nube y Metabase en Docker, con los protocolos de comunicación.',
        credito: 'Diagrama UML elaborado por Ethos IA a partir del código fuente de VicMar',
        pie: 'Diagrama de despliegue: nodos, entornos de ejecución, artefactos y protocolos de comunicación.',
        ancho: 3200,
        alto: 2120,
      },
      {
        tipo: 'p',
        texto:
          'El diagrama de componentes descompone el servidor en sus capas. La capa de servicio recibe las solicitudes y delega en cuatro componentes especializados: los servicios transversales de seguridad, auditoría y privacidad; la analítica predictiva, que entrena, calibra y explica el modelo; la consulta en lenguaje natural, que convierte preguntas en español en consultas verificadas; y los procesos por lotes, que cargan los datos y recalculan los riesgos. Las conexiones entre ellos se representan como interfaces: un círculo indica el servicio que un componente ofrece y un semicírculo, el que necesita. Esta separación permite sustituir o auditar cada pieza sin alterar las demás.',
      },
      {
        tipo: 'imagen',
        src: '/noticias/vicmar-uml-componentes.webp',
        alt: 'Diagrama UML de componentes de VicMar: subsistema Frontend conectado por la interfaz API REST al subsistema Backend, con los componentes api, core, ml, nl2sql y etl, y sus interfaces con SQL Server y los proveedores de IA.',
        credito: 'Diagrama UML elaborado por Ethos IA a partir del código fuente de VicMar',
        pie: 'Diagrama de componentes: interfaces provistas (círculo) y requeridas (semicírculo) entre las capas del sistema.',
        ancho: 3200,
        alto: 2000,
      },
      {
        tipo: 'p',
        texto:
          'El diagrama de secuencia sigue, paso a paso, el recorrido de una pregunta. Primero, un filtro de seguridad descarta cualquier intento de modificar datos o de consultar otra institución. Después, el sistema verifica si la pregunta coincide con alguna de las 40 métricas certificadas; si es así, ejecuta una consulta predefinida y la inteligencia artificial no interviene en la cifra. Solo cuando la pregunta es nueva se solicita a un proveedor de inteligencia artificial que proponga la consulta, la cual se valida antes de ejecutarse con una cuenta de solo lectura limitada a la institución del usuario. Este diseño responde a un principio de gobernanza: la inteligencia artificial sugiere, pero no decide ni accede directamente a los datos.',
      },
      {
        tipo: 'imagen',
        src: '/noticias/vicmar-uml-secuencia.webp',
        alt: 'Diagrama UML de secuencia de la consulta conversacional de VicMar: la autoridad escribe su pregunta, el frontend la envía a la API, que la clasifica con guardarraíles, la enruta a una métrica certificada o la genera con un proveedor de IA, la valida y la ejecuta en SQL Server con una cuenta de solo lectura.',
        credito: 'Diagrama UML elaborado por Ethos IA a partir del código fuente de VicMar',
        pie: 'Diagrama de secuencia: recorrido de una pregunta en español, con sus alternativas y controles.',
        ancho: 3200,
        alto: 2360,
      },
      {
        tipo: 'p',
        texto:
          'Finalmente, el diagrama de clases describe el almacén académico, organizado en esquema estrella: un modelo de datos que separa los hechos medibles, como matrículas, predicciones de riesgo o intervenciones de tutoría, de las dimensiones que los describen, como el estudiante, la carrera, la sede o el periodo. Cada tabla incluye el código de la institución a la que pertenece, de modo que, aunque varias universidades compartan la plataforma, cada una solo puede ver su propia información.',
      },
      {
        tipo: 'imagen',
        src: '/noticias/vicmar-uml-datos.webp',
        alt: 'Diagrama UML de clases del almacén académico de VicMar en esquema estrella: tablas de hechos fact_matriculas, fact_prediccion_abandono, fact_intervencion y fact_segmento_carrera, y dimensiones de alumno, carrera, sede, periodo, modalidad, estado de matrícula y tiempo, con claves y multiplicidades.',
        credito: 'Diagrama UML elaborado por Ethos IA a partir del código fuente de VicMar',
        pie: 'Diagrama de clases del almacén académico: tablas de hechos, dimensiones, claves y multiplicidades.',
        ancho: 3200,
        alto: 2160,
      },
      { tipo: 'h2', texto: 'De la predicción a la gobernanza de datos' },
      {
        tipo: 'p',
        texto:
          'Lo que distingue a VicMar de buena parte de la literatura científica no es solo su capacidad predictiva, sino su diseño para operar dentro de una institución. La mayoría de los modelos de abandono publicados permanece en cuadernos de programación, como Jupyter o Google Colab, que solo un especialista puede ejecutar e interpretar. VicMar traslada el modelo a la gestión cotidiana mediante una consulta en lenguaje natural: un decano, un director de carrera o el equipo de bienestar estudiantil formula su pregunta en español, como lo haría con un colega, y recibe la respuesta acompañada de su gráfico desde el teléfono móvil o la computadora. En las pruebas, el sistema respondió correctamente las 52 preguntas del conjunto de evaluación, con un tiempo de respuesta típico de 77 milésimas de segundo, y bloqueó las 8 consultas maliciosas diseñadas para intentar alterar la información almacenada.',
      },
      {
        tipo: 'animacion',
        src: '/noticias/vicmar-anim-consulta.mp4',
        poster: '/noticias/vicmar-anim-consulta.webp',
        alt: 'Animación: una pregunta en español recorre la API y los seis pasos de la consulta conversacional, se ejecuta en SQL Server con una cuenta de solo lectura y vuelve como respuesta con su gráfica.',
        credito: 'Ethos IA a partir del código fuente de VicMar, con datos sintéticos',
        pie: 'Recorrido de una consulta: de la pregunta en español a una respuesta verificada, sin que la inteligencia artificial pueda modificar los datos.',
        ancho: 1600,
        alto: 900,
      },
      {
        tipo: 'p',
        texto:
          'El sistema incorpora, además, los controles que la gobernanza de tecnologías de la información exige a cualquier herramienta que se emplee en el sector público. Cada alerta se explica mediante SHAP (SHapley Additive exPlanations), un método derivado de la teoría de juegos que distribuye el riesgo calculado entre los factores que lo originan, como la asistencia o el rendimiento en las evaluaciones, de modo que cualquier persona pueda verificar por qué se señaló a un estudiante. Cada versión del modelo queda registrada en MLflow, una plataforma de trazabilidad que conserva 27 parámetros y 33 métricas por entrenamiento, lo que permite reconstruir con qué datos y con qué configuración se produjo cualquier alerta. El índice de estabilidad poblacional (PSI, Population Stability Index) vigila de forma continua si el perfil de los estudiantes cambia lo suficiente como para exigir que el modelo vuelva a aprender.',
      },
      {
        tipo: 'p',
        texto:
          'En materia de protección de datos personales, el número de cédula se presenta enmascarado, cada función del sistema opera con el mínimo permiso necesario y la consulta en lenguaje natural solo puede leer la información, nunca modificarla. El principio rector es la supervisión humana: el sistema alerta y explica, pero la decisión de intervenir, y la forma de hacerlo, corresponde siempre a una persona.',
      },
      {
        tipo: 'animacion',
        src: '/noticias/vicmar-anim-alerta.mp4',
        poster: '/noticias/vicmar-anim-alerta.webp',
        alt: 'Animación: los datos pasan por la carga, el almacén en estrella y el modelo hasta generar una alerta explicada; una persona de bienestar estudiantil registra y cierra la intervención.',
        credito: 'Ethos IA a partir del código fuente de VicMar, con datos sintéticos',
        pie: 'De los datos a la alerta, y de la alerta a una persona: la decisión de intervenir queda siempre en manos humanas.',
        ancho: 1600,
        alto: 900,
      },
      {
        tipo: 'cita',
        texto: 'Un modelo que solo entiende un especialista no cambia nada; uno que puede consultar cualquier director a tiempo sí.',
        autor: 'Marlon Pérez y Víctor Lluilema, autores de VicMar',
      },
      { tipo: 'h2', texto: 'Alcance y limitaciones' },
      {
        tipo: 'p',
        texto:
          'Como corresponde a todo trabajo científico, los resultados deben leerse dentro de su alcance. Las cifras del contexto ecuatoriano provienen de un conjunto de datos sintéticos, y los datos reales empleados corresponden a una institución británica de educación a distancia. El desempeño del sistema con registros institucionales reales del Ecuador debe confirmarse mediante una implementación piloto, sujeta a los controles que establece la Ley Orgánica de Protección de Datos Personales. Esa confirmación no constituye un obstáculo técnico: es, precisamente, el paso que requiere una decisión institucional.',
      },
      { tipo: 'h2', texto: 'Implicaciones para la política pública' },
      {
        tipo: 'p',
        texto:
          'El caso plantea una cuestión que trasciende el ámbito de un trabajo de titulación. El Estado se ha fijado una meta de reducción de la deserción, recomienda en su propio plan el monitoreo temprano de alertas y vincula la retención estudiantil con la asignación de recursos. Las universidades disponen ya de los datos necesarios en sus sistemas académicos. Y existe ahora, desarrollada en una universidad pública y evaluada con rigor, una herramienta que convierte esos datos en alertas explicables, trazables y respetuosas de la privacidad. Cuando la viabilidad técnica está demostrada, la ausencia de adopción deja de ser una limitación tecnológica y se convierte en una decisión de gobernanza.',
      },
      {
        tipo: 'p',
        texto:
          'Corresponde, por tanto, preguntarse si no es responsabilidad del Consejo de Educación Superior, de la Secretaría de Educación Superior, Ciencia, Tecnología e Innovación (SENESCYT) y de los rectores de las instituciones de educación superior acoger este tipo de sistemas, someterlos a pilotos con datos reales y, una vez confirmado su desempeño, incorporarlos a la gestión de la permanencia estudiantil. Cada periodo académico sin alertas tempranas es un periodo más en el que la deserción vuelve a medirse cuando ya no hay nada que hacer.',
      },
      {
        tipo: 'p',
        texto:
          'El código fuente de VicMar es abierto y está publicado en GitHub, a disposición de la comunidad académica. Ethos IA pone esta experiencia al servicio de las instituciones de educación superior que decidan actuar antes de que sus estudiantes se vayan.',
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
