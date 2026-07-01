# Maison Vela — Tienda + Métricas

Guía rápida de lo que se agregó: tienda con carrito, reservas (lista de espera,
sin datos bancarios) y un backend propio con dashboard de KPIs protegido por login.

## Qué cambió

- **Estuche de 1 espacio eliminado.** Ahora solo hay de **2 y 3 espacios**.
- **Precios:** 2 espacios `$1,299` · 3 espacios `$1,599`.
  Las **ediciones especiales** (Heritage Green y Steel Blue) suman **+$100**.
  La lógica vive en [`src/data/products.js`](src/data/products.js) (`priceFor`, `SPECIAL_EDITION_IDS`).
- **Énfasis en las ediciones especiales** (verde y azul): insignia ★ "Edición especial"
  en el showcase, el modal, los swatches de color y el carrito.
- **Carrito + reserva:** agregar al carrito → cajón lateral → "Apartar mi estuche" →
  formulario de **lista de espera exclusiva**. Solo pide nombre, correo y teléfono.
  **Nunca** pide datos bancarios.
- **Métricas:** cada visita y acción se registra en tu backend (sin cookies, sin terceros)
  y, si pegas los tags, se reenvía a Google Analytics y Meta Pixel para optimizar anuncios.

## Cómo correrlo en local

Necesitas **dos** procesos: el frontend (Vite) y el backend (API).

### 1. Backend

```bash
cd server
cp .env.example .env        # ajusta usuario/contraseña/JWT_SECRET
npm install
npm start                   # http://localhost:4000
```

Credenciales por defecto (cámbialas en `.env`): usuario `admin`, contraseña `maisonvela`.
Para una contraseña segura genera su hash y ponlo en `ADMIN_PASSWORD_HASH`:

```bash
cd server && npm run hash -- "mi-contraseña-segura"
```

### 2. Frontend

```bash
npm install
npm run dev                 # http://localhost:5173
```

En desarrollo, Vite redirige `/api` al backend automáticamente (proxy en `vite.config.js`).

- Tienda: <http://localhost:5173/>
- **Dashboard:** <http://localhost:5173/admin.html>

## Publicar (producción)

La forma más simple es **un solo servidor**: el backend ya sirve el frontend ya compilado.

```bash
npm run build               # genera /dist (tienda + admin)
cd server && npm start      # sirve API + /dist en el puerto 4000
```

Entonces:
- Tienda → `https://tu-dominio.com/`
- Dashboard → `https://tu-dominio.com/admin`

Hospédalo donde corra Node con almacenamiento persistente (Railway, Render, Fly.io, un
VPS…). El archivo SQLite vive en `server/data/maisonvela.db` — asegúrate de que el disco
sea persistente para no perder leads ni métricas.

> Si prefieres separar (frontend estático en Vercel/Netlify + backend aparte), define
> `VITE_API_URL=https://api.tu-dominio.com/api` al compilar el frontend.

## KPIs disponibles en el dashboard

Visitas, visitantes únicos, sesiones, **tiempo medio en página**, interés
(productos vistos), agregados al carrito, checkout iniciado y **reservas
(conversión)**, además del **embudo de conversión**, visitas por día y tonos
más agregados. La pestaña **Reservas** lista cada lead con su contacto y selección.

## Conectar anuncios (Google Ads / Meta)

El tracking ya emite estos eventos: `page_view`, `view_item`, `add_to_cart`,
`begin_checkout`, `reservation`, `time_on_page`. Se reenvían solos a Google
Analytics (`gtag`) y Meta Pixel (`fbq`) **si** pegas sus snippets en
[`index.html`](index.html) dentro de `<head>`. No hay que tocar más código:
- GA4: el evento `reservation` te sirve como conversión (mapeado a `Lead` en Meta).
- Meta: `add_to_cart`→AddToCart, `begin_checkout`→InitiateCheckout, `reservation`→Lead.

## Notas de privacidad

- No se solicita ni almacena ningún dato bancario.
- El tracking no usa cookies; solo un id anónimo en `localStorage` del visitante.
- El dashboard requiere login y los endpoints `/api/admin/*` exigen token.
