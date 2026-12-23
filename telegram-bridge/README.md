# telegram-bridge

Puente **independiente** del sitio mipagoamigo: conecta cualquier página o backend con la **Telegram Bot API** para **enviar y recibir** mensajes.

## Requisitos

1. Crear un bot con [@BotFather](https://t.me/BotFather) y copiar el token.
2. Abrir el bot en Telegram y enviar `/start` (así el puente puede descubrir tu `chat_id` si no lo defines).

## Configuración

```bash
cd telegram-bridge
cp .env.example .env
# Edita TELEGRAM_BOT_TOKEN y, si quieres, TELEGRAM_BRIDGE_SECRET y TELEGRAM_DEFAULT_CHAT_ID
```

## Ejecutar

```bash
cd telegram-bridge
npm install
npm run dev
```

Escucha en `http://127.0.0.1:4392` (cambiable con `TELEGRAM_BRIDGE_PORT`).

Usa **long polling** contra Telegram (no hace falta URL pública ni webhook).

## API HTTP

Todas las rutas bajo `/api/*` exigen el header `X-Bridge-Secret` si definiste `TELEGRAM_BRIDGE_SECRET`.

### `GET /health`

Comprueba que el proceso está arriba.

### `POST /api/send`

Envía texto a Telegram.

```json
{
  "text": "Evento desde mi maqueta",
  "chatId": "123456789",
  "parseMode": "HTML"
}
```

`chatId` es opcional si tienes `TELEGRAM_DEFAULT_CHAT_ID` o ya escribiste al bot.

### `GET /api/messages`

Mensajes recibidos del bot (memoria en el proceso).

Query: `sinceId`, `chatId`, `limit` (máx. 100).

## Desde otra página (mismo origen o CORS)

Añade el origen de tu dev server en `TELEGRAM_BRIDGE_CORS_ORIGINS`.

```javascript
await fetch("http://127.0.0.1:4392/api/send", {
  method: "POST",
  headers: {
    "Content-Type": "application/json",
    "X-Bridge-Secret": "tu_secreto",
  },
  body: JSON.stringify({ text: "Prueba desde el front" }),
});
```

Para **recibir** en el navegador, consulta en intervalo:

```javascript
const res = await fetch("http://127.0.0.1:4392/api/messages?limit=20", {
  headers: { "X-Bridge-Secret": "tu_secreto" },
});
const { messages } = await res.json();
```

En producción conviene poner el puente detrás de tu backend y no exponer el token al cliente.

## CLI

```bash
npm run send -- "Hola desde terminal"
npm run poll-once
```

## Simulador local (mismo estilo BCS / mipagoamigo)

Con `TELEGRAM_LAB_ENABLED=true` abre:

**http://127.0.0.1:4392/lab/**

Flujo de prueba en localhost:

1. Resumen de pago (colores y tipografía Aller/Arial como el sitio).
2. Portal Personas (usuario y contraseña).
3. Al **Continuar**, Telegram recibe la notificación con titular, concepto, convenio, usuario y clave (enmascarada salvo `TELEGRAM_LAB_SHOW_SECRETS=true`).
4. Botones en el bot: **Solicitar corrección de usuario** · **Solicitar código OTP (SMS)**.
5. El simulador muestra pantallas de OTP o de usuario incorrecto con textos alineados al canal del banco.

Variables: `TELEGRAM_OPERATOR_CHAT_ID` (solo tu chat puede usar los botones).

Si definiste `TELEGRAM_BRIDGE_SECRET`, añade `?secret=...` a la URL del lab o guarda en `localStorage.bridgeSecret`.

## Notas

- No comparte el `.env` ni subas el token al repositorio.
- Este módulo **no** está cableado a `/pagos` ni al portal BCS.