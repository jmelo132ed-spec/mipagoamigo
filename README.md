# MiPagoAmigo

Réplica visual del canal público **mipagoamigo** (Banco Caja Social). La portada muestra el carrusel y los cuatro accesos del portal. La búsqueda de recibos y las categorías funcionan con datos de ejemplo. No procesa pagos reales ni se conecta a PSE.

## Cómo usarlo

1. En la portada, elija un servicio: **Pago de Productos Banco Caja Social**, **Recibos y Facturas**, **Seguridad Social** (SOI) o **Impuestos Nacionales** (DIAN).
2. En **Recibos y Facturas**, escriba el nombre de la empresa (por ejemplo `claro` o `etb`). El autocompletar y los resultados usan el catálogo público de convenios de mipagoamigo.
3. En **Pago de Productos Banco Caja Social** escriba el número del crédito o tarjeta (11, 13 o 16 dígitos). Aparecen los datos del convenio, el valor a pagar, el medio de pago (PSE) y la confirmación, igual que en el original.
4. En un convenio de Recibos y Facturas, **Pagar** pide la referencia, el valor y el medio de pago. El flujo se detiene antes de PSE: esta réplica no debita ni pide claves de bancos.
5. **¿Qué es mipagoamigo?** y **Preguntas frecuentes** reproducen las páginas de consulta del portal.

## Consulta de convenios

La búsqueda replica `POST /MPA_WebSite/ServicePayments/GetAgreementSearchResult`:

- Autocompletar: el mismo listado de ~19.000 nombres del portal, coincidencia por contiene, máximo 100 sugerencias.
- Resultados: mismos criterios, 10 por página, orden alfabético, columnas Nombre / Categoría / Ciudad / Pagar.
- El original exige reCAPTCHA v3 atado a mipagoamigo.com, así que el clon no reenvía el token ni continúa hacia PSE.

## Desarrollo

```bash
npm install
npm run dev
```

El servidor de desarrollo queda en `http://127.0.0.1:4317`.

```bash
npm run build
npm run preview
```

## Stack

Astro, TypeScript y Tailwind CSS. Tipografías Aller y Arial locales en `public/fonts/`. Imágenes del portal original en `public/images/`.
