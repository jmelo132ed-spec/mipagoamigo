# MiPagoAmigo

Réplica visual del canal público **mipagoamigo** (Banco Caja Social). La portada muestra el carrusel y los cuatro accesos del portal. La búsqueda de recibos y las categorías funcionan con datos de ejemplo. No procesa pagos reales ni se conecta a PSE.

## Cómo usarlo

1. En la portada, elija un servicio: **Pago de Productos Banco Caja Social**, **Recibos y Facturas**, **Seguridad Social** (SOI) o **Impuestos Nacionales** (DIAN).
2. En **Recibos y Facturas**, escriba el nombre del convenio (por ejemplo `Claro` o `EPM`) o abra **Categorías**.
3. El listado muestra comercios de muestra. Al entrar a uno, el flujo se detiene antes de cualquier débito.
4. **¿Qué es mipagoamigo?** y **Preguntas frecuentes** reproducen las páginas de consulta del portal.

## Datos de ejemplo

Por defecto `PUBLIC_USE_MOCK=true`. La lógica de consulta está en `src/services/api.ts` y los convenios en `src/data/mockData.ts`. Para apuntar a un API propio:

```
PUBLIC_USE_MOCK=false
PUBLIC_API_URL=https://su-api.ejemplo.com
```

El cliente espera `GET /categories` y `GET /agreements?name=&categoryId=`.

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
