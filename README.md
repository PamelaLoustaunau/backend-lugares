# Backend — Selector de Lugares

API REST desarrollada con **Node.js** y **Express**, conectada a una base de datos **PostgreSQL** desplegada en **Render**. Gestiona el catálogo de lugares disponibles, los usuarios y los lugares favoritos de cada usuario.

## Despliegue en producción

- **API (Web Service):** desplegada en **Render** (`https://backend-lugares.onrender.com`).
- **Base de datos:** **PostgreSQL** alojada en **Render** (región Virginia / US East), inicializada mediante el script `db/init.sql`.
- **Frontend conectado:** aplicación React desplegada en **Vercel** que consume esta API mediante `VITE_API_URL`.

> **Nota sobre el plan gratuito de Render:** la instancia gratuita del servicio web entra en reposo tras unos minutos de inactividad, por lo que la primera petición luego de un período sin uso puede tardar unos segundos en responder.

## Tecnologías utilizadas y su función

- **Node.js (ES Modules):** entorno de ejecución del servidor (`"type": "module"`).
- **Express (`express`):** creación del servidor HTTP, definición de rutas REST, parseo de JSON en el body (`express.json()`) y entrega de imágenes estáticas desde la carpeta `images/` (`express.static('images')`).
- **PostgreSQL + `pg`:** motor de base de datos relacional y cliente oficial de Node.js para ejecutar consultas SQL parametrizadas mediante un `Pool` de conexiones (`db/conexion.js`).
- **Dotenv (`dotenv/config`):** carga de variables de entorno desde un archivo `.env` en desarrollo local (`PORT`, `DATABASE_URL`).
- **CORS mediante middleware propio:** configuración de encabezados HTTP (`Access-Control-Allow-Origin`, `Access-Control-Allow-Methods`, `Access-Control-Allow-Headers`) en `app.js` para permitir peticiones desde el frontend sin necesidad de paquetes externos.

## Estructura del proyecto

backend-lugares/
├── db/
│   ├── conexion.js   # Configuración del Pool de PostgreSQL (soporta DATABASE_URL y SSL en Render)
│   └── init.sql      # Definición de tablas y carga de datos iniciales
├── images/           # Archivos de imagen estáticos asociados a cada lugar
├── app.js            # Servidor Express, middlewares (estáticos, JSON, CORS) y endpoints
└── package.json      # Dependencias y script de inicio ("start": "node app.js")

## Estructura de la base de datos (`db/init.sql`)

La base de datos relacional está compuesta por tres tablas:

1. **`usuarios`**
   - `id` (`SERIAL PRIMARY KEY`): identificador autoincremental.
   - `nombre` (`VARCHAR(100) NOT NULL`): nombre del usuario.
   - *Datos iniciales:* `Lucía`, `Mateo` y `Sofía`.

2. **`lugares`**
   - `id` (`VARCHAR(20) PRIMARY KEY`): código del lugar (`p1` a `p18`).
   - `titulo` (`VARCHAR(150) NOT NULL`): nombre del destino.
   - `imagen_src` (`VARCHAR(255) NOT NULL`): nombre del archivo de imagen servido desde `/images`.
   - `imagen_alt` (`TEXT NOT NULL`): descripción accesible de la imagen.
   - `lat` y `lon` (`DOUBLE PRECISION NOT NULL`): coordenadas geográficas.
   - *Datos iniciales:* 18 lugares precargados (Cascada del Bosque, Dunas del Desierto del Sahara, Cumbres del Himalaya, Machu Picchu, entre otros).

3. **`favoritos_usuario`** *(tabla intermedia N:M)*
   - `usuario_id` (`INTEGER`): clave foránea hacia `usuarios(id)` con `ON DELETE CASCADE` (al eliminar un usuario se eliminan automáticamente sus favoritos).
   - `lugar_id` (`VARCHAR(20)`): clave foránea hacia `lugares(id)` con `ON DELETE CASCADE`.
   - `PRIMARY KEY (usuario_id, lugar_id)`: evita duplicados de un mismo lugar para el mismo usuario.
   - *Datos iniciales:* 2 lugares favoritos precargados para cada usuario inicial.

## Ejecución en local

1. **Instalar dependencias:**
   `npm install`

2. **Configurar variables de entorno:**
   Creá un archivo `.env` en la raíz del proyecto con la conexión a tu base local:
   - `PORT=3000`
   - `DATABASE_URL=postgresql://usuario:password@localhost:5432/selector_lugares`

3. **Inicializar la base de datos:**
   Ejecutá el contenido de `db/init.sql` sobre tu base de datos PostgreSQL.

4. **Iniciar el servidor:**
   `npm start`
   Quedará disponible en `http://localhost:3000`.

## Endpoints de la API

- `GET /lugares` — Devuelve todos los lugares disponibles ordenados por `id`.
- `GET /usuarios` — Devuelve el listado de usuarios registrados.
- `POST /usuarios` — Crea un usuario nuevo validando que el nombre no esté vacío ni repetido.
- `DELETE /usuarios/:usuarioId` — Elimina un usuario (y sus favoritos en cascada).
- `GET /usuarios/:usuarioId/favoritos` — Devuelve los lugares favoritos de un usuario (`INNER JOIN` entre `favoritos_usuario` y `lugares`).
- `POST /usuarios/:usuarioId/favoritos` — Agrega un lugar a los favoritos de un usuario (`ON CONFLICT DO NOTHING`).
- `DELETE /usuarios/:usuarioId/favoritos/:lugarId` — Quita un lugar de los favoritos de un usuario.