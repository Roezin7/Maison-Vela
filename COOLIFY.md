# Deploy en Coolify

Esta app queda lista para desplegarse como un solo servicio Docker:

- Vite compila el frontend en `dist`.
- Express sirve `dist` y la API bajo `/api`.
- SQLite guarda datos en `/data/maisonvela.db`.

## Opcion recomendada: Dockerfile

1. Crea un nuevo recurso en Coolify desde tu repositorio.
2. Selecciona build con `Dockerfile`.
3. Puerto interno: `3000`.
4. Agrega almacenamiento persistente:
   - Mount path: `/data`
5. Define variables de entorno:

```env
NODE_ENV=production
PORT=3000
DB_PATH=/data/maisonvela.db
ADMIN_USER=admin
ADMIN_PASSWORD_HASH=$2a$10$fU39urPZASc4ozbyHibbeOjQUw0UxrnkZIQ8AIsihJOgust9DRQOi
JWT_SECRET=qwe_asd_zxc
CORS_ORIGIN=https://maisonvela.mx
```

Para generar el hash de la contraseña admin:

```bash
cd server
npm run hash -- "tu-password-seguro"
```

Si todavia no tienes dominio definitivo, deja `CORS_ORIGIN` vacio. Cuando publiques con dominio real, configuralo para cerrar CORS.

## Alternativa: Docker Compose

Tambien puedes usar `compose.yaml`. En ese caso Coolify creara el volumen `maison-vela-data` para persistir SQLite.

## Rutas utiles

- Sitio: `/`
- Admin: `/admin`
- Health check: `/api/health`

## Checklist antes de publicar

- Cambiar `JWT_SECRET`.
- Usar `ADMIN_PASSWORD_HASH` en lugar de la contrasena por defecto.
- Configurar volumen persistente en `/data`.
- Configurar dominio y HTTPS en Coolify.
- Configurar `CORS_ORIGIN` con el dominio publico.
