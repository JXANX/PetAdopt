# PetAdopt

API REST y sitio web para la adopción de mascotas de un refugio. Las personas ven quién busca casa y envían su solicitud; el equipo del refugio publica fichas y decide cada caso.

![Portada de PetAdopt](docs/portada.webp)

**Stack:** Node.js, TypeScript, Express, PostgreSQL, Sequelize, Zod, JWT y Docker. El sitio usa HTML, CSS y JavaScript sin framework.

## Probarlo en un minuto

Solo necesitas Node 20 o superior. La demo usa un PostgreSQL en memoria, sin instalar nada más:

```bash
npm install
npm run demo
```

Abre <http://localhost:3001>. Para ver el lado del refugio, entra con `refugio` / `demo-refugio`. Los datos se borran al cerrar.

## Con Docker

```bash
cp .env.example .env    # y define JWT_SECRET
docker compose up --build
```

Para crear la cuenta del refugio y los animales de ejemplo, define `ADMIN_PASSWORD` en `.env` y ejecuta `npm run seed`.

## Cómo está organizado

```
src/
  routes/         rutas y permisos
  controllers/    leen la petición y responden
  services/       reglas del negocio
  repositories/   consultas
  models/         tablas
frontend/         sitio web, servido por el mismo servidor
test/             pruebas de integración
```

## Decisiones

- **Dos personas, la misma mascota.** La reserva es un `UPDATE ... WHERE status = 'available'` dentro de una transacción. Si llegan dos solicitudes a la vez, solo una entra. Hay una prueba para ese caso.
- **Una decisión es definitiva.** Repetir una respuesta devuelve `409`, para que un rechazo tardío no libere a una mascota ya adoptada.
- **Contraseñas con bcrypt.** El login responde lo mismo si el usuario no existe o si la clave está mal.
- **Roles en el servidor.** El registro ignora cualquier `role` que envíe el cliente.
- **Fotos.** Solo JPG, PNG o WebP de hasta 4 MB, con nombre generado por el servidor.
- **Retratos.** Si un animal no tiene foto, el sitio dibuja uno en SVG según su raza. El color del collar indica su estado.

## API

| Método | Ruta | Quién |
| :-- | :-- | :-- |
| POST | `/api/register`, `/api/login` | Cualquiera |
| GET, PUT | `/api/me` | Usuario |
| GET | `/api/pets?species=gato&status=available` | Cualquiera |
| GET | `/api/pets/:id`, `/api/pets/statistics` | Cualquiera |
| POST, PUT, DELETE | `/api/pets`, `/api/pets/:id` | Refugio |
| POST | `/api/adoptions` | Usuario |
| GET | `/api/adoptions/mine` | Usuario |
| GET | `/api/adoptions` | Refugio |
| PATCH | `/api/adoptions/:id` | Refugio |

## Pruebas

```bash
npm test
```

Cubren permisos, solicitudes simultáneas, decisiones repetidas, validación y subida de archivos.
