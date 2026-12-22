export type Category = {
  id: number;
  name: string;
  icon: string;
  iconHover: string;
};

export type Agreement = {
  id: number;
  name: string;
  categoryId: number;
  categoryName: string;
  referenceLabel: string;
};

export const categories: Category[] = [
  { id: 2, name: "CELULARES, INTERNET Y TELEVISION", icon: "television.png", iconHover: "televisionh.png" },
  { id: 7, name: "CONJUNTOS RESIDENCIALES", icon: "administracion.png", iconHover: "administracionh.png" },
  { id: 11, name: "CONSTRUCTORAS", icon: "constructoras.png", iconHover: "constructorash.png" },
  { id: 8, name: "ENTIDADES EDUCATIVAS", icon: "educativas.png", iconHover: "educativash.png" },
  { id: 10, name: "GREMIOS Y FUNDACIONES", icon: "clubes.png", iconHover: "clubesh.png" },
  { id: 6, name: "IMPUESTOS Y PAGOS OFICIALES", icon: "impuestos.png", iconHover: "impuestosh.png" },
  { id: 5, name: "INMOBILIARIAS", icon: "entidades.png", iconHover: "entidadesh.png" },
  { id: 13, name: "NOTARIAS", icon: "notarias.png", iconHover: "notariash.png" },
  { id: 3, name: "PRENSA Y SUSCRIPCIONES", icon: "prensa.png", iconHover: "prensah.png" },
  { id: 4, name: "SALUD", icon: "salud.png", iconHover: "saludh.png" },
  { id: 14, name: "SEGUROS Y FIDUCIARIA", icon: "segurosyfiduciaria.png", iconHover: "segurosyfiduciariah.png" },
  { id: 1, name: "SERVICIOS PUBLICOS", icon: "servicios.png", iconHover: "serviciosh.png" },
  { id: 9, name: "TRANSPORTE PUBLICO Y DE CARGA", icon: "transporte.png", iconHover: "transporteh.png" },
  { id: 12, name: "VIAJES Y TURISMO", icon: "viajes.png", iconHover: "viajesh.png" },
  { id: 15, name: "OTROS", icon: "otros.png", iconHover: "otrosh.png" },
];

export const agreements: Agreement[] = [
  { id: 101, name: "CLARO", categoryId: 2, categoryName: "CELULARES, INTERNET Y TELEVISION", referenceLabel: "Número de cuenta o referencia" },
  { id: 102, name: "MOVISTAR", categoryId: 2, categoryName: "CELULARES, INTERNET Y TELEVISION", referenceLabel: "Número de línea" },
  { id: 103, name: "TIGO UNE", categoryId: 2, categoryName: "CELULARES, INTERNET Y TELEVISION", referenceLabel: "Número de cuenta" },
  { id: 104, name: "ETB", categoryId: 2, categoryName: "CELULARES, INTERNET Y TELEVISION", referenceLabel: "Número de cuenta" },
  { id: 105, name: "DIRECTV", categoryId: 2, categoryName: "CELULARES, INTERNET Y TELEVISION", referenceLabel: "Número de contrato" },
  { id: 106, name: "WOM", categoryId: 2, categoryName: "CELULARES, INTERNET Y TELEVISION", referenceLabel: "Número de línea" },
  { id: 201, name: "EPM", categoryId: 1, categoryName: "SERVICIOS PUBLICOS", referenceLabel: "Referencia de pago" },
  { id: 202, name: "CODENSA", categoryId: 1, categoryName: "SERVICIOS PUBLICOS", referenceLabel: "Número de cuenta contrato" },
  { id: 203, name: "GAS NATURAL", categoryId: 1, categoryName: "SERVICIOS PUBLICOS", referenceLabel: "Número de cuenta" },
  { id: 204, name: "ACUEDUCTO DE BOGOTA", categoryId: 1, categoryName: "SERVICIOS PUBLICOS", referenceLabel: "Número de matrícula" },
  { id: 205, name: "VANTI", categoryId: 1, categoryName: "SERVICIOS PUBLICOS", referenceLabel: "Número de cuenta" },
  { id: 206, name: "CENS", categoryId: 1, categoryName: "SERVICIOS PUBLICOS", referenceLabel: "Referencia" },
  { id: 301, name: "SECRETARIA DE HACIENDA DE BOGOTA", categoryId: 6, categoryName: "IMPUESTOS Y PAGOS OFICIALES", referenceLabel: "Número de liquidación" },
  { id: 302, name: "DIAN", categoryId: 6, categoryName: "IMPUESTOS Y PAGOS OFICIALES", referenceLabel: "Número de formulario" },
  { id: 303, name: "RUNT", categoryId: 6, categoryName: "IMPUESTOS Y PAGOS OFICIALES", referenceLabel: "Número de trámite" },
  { id: 401, name: "SURA", categoryId: 4, categoryName: "SALUD", referenceLabel: "Número de documento" },
  { id: 402, name: "SANITAS", categoryId: 4, categoryName: "SALUD", referenceLabel: "Número de contrato" },
  { id: 403, name: "COMPENSAR", categoryId: 4, categoryName: "SALUD", referenceLabel: "Número de afiliación" },
  { id: 501, name: "SEGUROS BOLIVAR", categoryId: 14, categoryName: "SEGUROS Y FIDUCIARIA", referenceLabel: "Número de póliza" },
  { id: 502, name: "SEGUROS SURA", categoryId: 14, categoryName: "SEGUROS Y FIDUCIARIA", referenceLabel: "Número de póliza" },
  { id: 601, name: "UNIVERSIDAD NACIONAL", categoryId: 8, categoryName: "ENTIDADES EDUCATIVAS", referenceLabel: "Código de estudiante" },
  { id: 602, name: "UNIVERSIDAD JAVERIANA", categoryId: 8, categoryName: "ENTIDADES EDUCATIVAS", referenceLabel: "Código de estudiante" },
  { id: 701, name: "EL TIEMPO", categoryId: 3, categoryName: "PRENSA Y SUSCRIPCIONES", referenceLabel: "Número de suscripción" },
  { id: 801, name: "BANQUETE DEL MILLON", categoryId: 10, categoryName: "GREMIOS Y FUNDACIONES", referenceLabel: "Número de donación" },
  { id: 901, name: "NOTARIA 1 DE BOGOTA", categoryId: 13, categoryName: "NOTARIAS", referenceLabel: "Número de escritura" },
  { id: 1001, name: "AVIANCA", categoryId: 12, categoryName: "VIAJES Y TURISMO", referenceLabel: "Código de reserva" },
  { id: 1101, name: "SITP", categoryId: 9, categoryName: "TRANSPORTE PUBLICO Y DE CARGA", referenceLabel: "Número de tarjeta" },
  { id: 1201, name: "CONSTRUCTORA BOLIVAR", categoryId: 11, categoryName: "CONSTRUCTORAS", referenceLabel: "Número de crédito" },
  { id: 1301, name: "ADMINISTRACION CONJUNTO LOS PINOS", categoryId: 7, categoryName: "CONJUNTOS RESIDENCIALES", referenceLabel: "Número de inmueble" },
];

export type HomeSlide = {
  src: string;
  alt: string;
  href: string;
  external?: boolean;
};

export type HomeTile = {
  href: string;
  src: string;
  label: string;
  external?: boolean;
  logo?: string;
  logoAlt?: string;
  logoInvert?: boolean;
};

export const homeSlides: HomeSlide[] = [
  {
    src: "/images/home/banner-1.jpg",
    alt: "Bienvenido a mipagoamigo",
    href: "https://www.bancocajasocial.com/canales-alternos/mipagoamigo/",
    external: true,
  },
  {
    src: "/images/home/banner-2.jpg",
    alt: "Banquete del millón",
    href: "/pagos",
  },
  {
    src: "/images/home/banner-3.jpg",
    alt: "CDT Banco Caja Social",
    href: "https://digital.bancocajasocial.com/cdt?utm_source=mipagoamigo&utm_medium=banner&utm_campaign=cdt_beneficios",
    external: true,
  },
];

export const homeTiles: HomeTile[] = [
  {
    href: "/productos",
    src: "/images/home/banner-1009.jpg",
    label: "Pago de Productos<br />Banco Caja Social",
  },
  {
    href: "/pagos",
    src: "/images/home/banner-4.jpg",
    label: "Recibos y Facturas",
  },
  {
    href: "https://servicio.nuevosoi.com.co/soi/index.do?codigoBanco=32",
    src: "/images/home/banner-5.jpg",
    label: "Seguridad<br />Social",
    logo: "/images/home/logo-soi.png",
    logoAlt: "SOI",
    external: true,
  },
  {
    href: "https://psedian.pse.com.co/PSEHostingUI/DIANTicketOffice.aspx?Banco=1032",
    src: "/images/home/banner-6.jpg",
    label: "Impuestos<br />Nacionales",
    logo: "/images/home/logo-dian.png",
    logoAlt: "DIAN",
    logoInvert: true,
    external: true,
  },
];

export const siteCopy = {
  title: "MiPagoAmigo",
  navAbout: "¿QUÉ ES MIPAGOAMIGO?",
  navFaq: "PREGUNTAS FRECUENTES",
  follow: "SÍGUENOS",
  paymentsHeading: "Pago de recibos y facturas",
  searchHint: "Ingrese el nombre de la empresa o comercio a la cual le va a realizar el pago.",
  searchPlaceholder: "Nombre del convenio",
  categoriesHint: "Para facilitar su búsqueda seleccione una de las categorías disponibles. ",
  categoriesLink: "Categorías",
  lineaTitle: "Línea Amiga",
  lineaBogota: "601 542 6446 en Bogotá",
  lineaNacional: "01 8000 910038 en otras ciudades",
  lineaCel: "#233 sin costo",
  contact: "Contáctenos",
  channels: "Canales Alternos",
  portalOf: "Un portal de:",
  copyright: "Copyright © 2026 Banco Caja Social",
  terms: "Términos y Condiciones",
  defender: "Defensor del consumidor financiero",
  browsers: "Este sitio es compatible con Google Chrome, Mozilla Firefox y Microsoft Edge.",
  aboutTitle: "¿Qué es mipagoamigo?",
  aboutBody:
    "Es una plataforma virtual creada por el Banco Caja Social para que sus usuarios puedan realizar sus pagos de recibos y facturas de forma cómoda, sin desplazamientos, filas ni visitas a oficinas.",
  aboutBody2:
    "Pueden hacerlo desde cualquier lugar y en cualquier horario, utilizando el servicio de PSE (Pagos Seguros en Línea), el cual le permite debitar el dinero de la entidad financiera en la que tiene sus recursos y depositarlo en la entidad financiera recaudadora que defina la empresa o comercio al cuál le está generando los pagos.",
  faqIntro:
    "Si la respuesta que busca no está relacionada en esta sección puede comunicarse con nosotros a través de la Línea Amiga #233 desde su celular, marcando desde un fijo 601 542 6446 en Bogotá o 01 8000 910038 en el resto del país.",
};
