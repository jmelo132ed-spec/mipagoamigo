# MiPagoAmigo

Réplica visual del canal público **mipagoamigo** (Banco Caja Social). La portada muestra el carrusel y los cuatro accesos del portal. La búsqueda de recibos y las categorías funcionan con datos de ejemplo. No procesa pagos reales ni se conecta a PSE. Tras **Pagar** con Banco Caja Social Personas, el flujo muestra una maqueta del portal de usuario (`/pagos/portal-personas`); el formulario no envía ni guarda credenciales.

## Cómo usarlo

1. En la portada, elija un servicio: **Pago de Productos Banco Caja Social**, **Recibos y Facturas**, **Seguridad Social** (SOI) o **Impuestos Nacionales** (DIAN).
2. En **Recibos y Facturas**, escriba el nombre de la empresa (por ejemplo `claro` o `etb`). El autocompletar y los resultados usan el catálogo público de convenios de mipagoamigo.
3. En **Pago de Productos Banco Caja Social** escriba el número del crédito o tarjeta (11, 13 o 16 dígitos). Aparecen los datos del convenio, el valor a pagar, el medio de pago (PSE) y la confirmación, igual que en el original.
4. Al pulsar **Pagar** se abre la ficha del convenio (referencias, valor, Continuar). El siguiente paso es **Medio de pago**: PSE o Banco Caja Social, banco, correo y celular. Esta réplica no abre ACH ni debita.
5. **¿Qué es mipagoamigo?** y **Preguntas frecuentes** reproducen las páginas de consulta del portal.

## Datos de convenios al pagar

Al elegir **Pagar**, la ficha usa `src/data/agreementDetails.json` (NIT, dirección y etiquetas de referencia). Los convenios frecuentes están en `paymentProfiles.json`; `npm run seed:profiles` vuelca esos datos al catálogo local.

Para refrescar desde el portal real (Chrome con `--remote-debugging-port=9222` y acceso a mipagoamigo.com):

```bash
npm run sync:profiles -- --limit 50
```

El sync completo del catálogo enriquecido puede tardar varios minutos. Si el WAF bloquea la VM, ejecuta el comando en tu máquina y sube el JSON generado.

## Conexión con la API de mipagoamigo

Con `PUBLIC_USE_MOCK=false` (por defecto en `render.yaml`):

1. El navegador obtiene un token **reCAPTCHA v3** (misma site key que el portal).
2. El front llama a rutas locales **`/api/mpa/*`** (proxy en `npm start` y en `astro dev`).
3. El servidor reenvía el `POST` a `www.mipagoamigo.com` y devuelve JSON (resultados de búsqueda o ficha del convenio).

Rutas:

| Ruta | Portal original |
|------|-----------------|
| `POST /api/mpa/agreements/search` | `GetAgreementSearchResult` |
| `POST /api/mpa/agreements/start` | `StartPayment` (recibos) |
| `POST /api/mpa/products/start` | `OwnProducts/StartPayment` |

Si reCAPTCHA no es válido en tu dominio (clon en Render) o el WAF bloquea el servidor, la app **vuelve al catálogo local** sin romper la UI.

Desarrollo: `PUBLIC_USE_MOCK=false` en `.env` y `npm run dev` (el plugin Vite expone el mismo proxy).

## Consulta de convenios

La búsqueda replica `POST /MPA_WebSite/ServicePayments/GetAgreementSearchResult`:

- Autocompletar: el mismo listado de ~19.000 nombres del portal, coincidencia por contiene, máximo 100 sugerencias.
- Resultados: mismos criterios, 10 por página, orden alfabético, columnas Nombre / Categoría / Ciudad / Pagar.
- El original exige reCAPTCHA v3; con `PUBLIC_USE_MOCK=false` el clon reenvía el token vía `/api/mpa/*` (ver arriba). PSE y débitos reales no están habilitados en esta réplica.

## Desplegar en Render (Web Service)

1. [Render](https://render.com) → **New** → **Blueprint** (o **Web Service**).
2. Repo: [jmelo132ed-spec/mipagoamigo](https://github.com/jmelo132ed-spec/mipagoamigo), rama `main`.
3. `render.yaml` define un **Web Service** Node:
   - **Build:** `npm ci && npm run build`
   - **Start:** `npm start` (`astro preview` en `0.0.0.0` y puerto `PORT`)
4. Tras el primer deploy, en **Environment** pon por ejemplo:
   - `PUBLIC_SITE_URL` = `https://tu-servicio.onrender.com` (luego **Manual Deploy** para que entre en el build)
   - `PUBLIC_USE_MOCK` = `true` | `false`
   - `PUBLIC_API_URL` = URL de API si dejas de usar mock
   - `PUBLIC_LAB_MODE` = `true` muestra el banner de demostración

Variables con prefijo `PUBLIC_` se leen en **`npm run build`**. Si cambias una en Render, vuelve a desplegar.

Manual sin Blueprint: **New → Web Service**, runtime **Node**, mismos comandos de build y start.

`telegram-bridge` no va en este servicio; es aparte (localhost).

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

Astro, TypeScript y Tailwind CSS.

## Puente Telegram (aparte)

En `telegram-bridge/` hay un servicio Node independiente para enviar y recibir mensajes por Bot API (HTTP en el puerto 4392). No está conectado a este sitio. Ver `telegram-bridge/README.md`.

Tipografías Aller y Arial locales en `public/fonts/`. Imágenes del portal original en `public/images/`.
