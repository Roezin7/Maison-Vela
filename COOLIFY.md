# Deploy en Coolify

Esta app queda lista para desplegarse como un solo servicio Docker:

- Vite compila el frontend en `dist`.
- Express sirve `dist` y la API bajo `/api`.
- Postgres (base de datos de Coolify) guarda eventos y reservas.

## Opcion recomendada: Dockerfile

1. Crea una base de datos Postgres en Coolify (o usa una existente).
2. Crea un nuevo recurso en Coolify desde tu repositorio.
3. Selecciona build con `Dockerfile`.
4. Puerto interno: `3000`.
5. Define variables de entorno:

```env
NODE_ENV=production
PORT=3000
DATABASE_URL=postgres://postgres:jMzQkUS7S2u0PpXdeKtZnVPqpaDJloXepqZ7VPKONbVWuNUm6i3Zo9xXzq2AZz25@c1if82ofn7zh986iqtcuxsgc:5432/postgres
ADMIN_USER=admin
ADMIN_PASSWORD_HASH=$2a$10$fU39urPZASc4ozbyHibbeOjQUw0UxrnkZIQ8AIsihJOgust9DRQOi
JWT_SECRET=qwe_asd_zxc
CORS_ORIGIN=https://maisonvela.mx
```

> El host `c1if82ofn7zh986iqtcuxsgc` es interno de la red de Coolify: úsalo cuando la
> app y Postgres viven en el mismo Coolify. Si conectas desde fuera por una URL
> publica con TLS, añade `DATABASE_SSL=true`. Las tablas se crean solas al arrancar.

Para generar el hash de la contraseña admin:

```bash
cd server
npm run hash -- "tu-password-seguro"
```

Si todavia no tienes dominio definitivo, deja `CORS_ORIGIN` vacio. Cuando publiques con dominio real, configuralo para cerrar CORS.

Para desarrollo local sin Postgres, la app cae automaticamente a SQLite: deja
`DATABASE_URL` vacio y opcionalmente define `DB_PATH` (por defecto `server/data/maisonvela.db`).

## Alternativa: Docker Compose

Tambien puedes usar `compose.yaml`. Recuerda pasar `DATABASE_URL` apuntando a tu Postgres.

## Rutas utiles

- Sitio: `/`
- Admin: `/admin`
- Health check: `/api/health`

## Checklist antes de publicar

- Cambiar `JWT_SECRET`.
- Usar `ADMIN_PASSWORD_HASH` en lugar de la contrasena por defecto.
- Configurar `DATABASE_URL` con tu Postgres de Coolify.
- Configurar dominio y HTTPS en Coolify.
- Configurar `CORS_ORIGIN` con el dominio publico.
