# 🎮 Videojuegos Favoritos

Aplicación web para **buscar videojuegos, guardarlos en tu estantería personal y marcar los que ya has terminado**. Proyecto final individual del curso de Full Stack.

| | |
|---|---|
| 🌐 **Aplicación en línea** | https://videojuegos-favoritos-jmftbfs.netlify.app |
| 🔌 **API** | https://videojuegos-favoritos-api.onrender.com |
| 📖 **Documentación de la API (Swagger)** | https://videojuegos-favoritos-api.onrender.com/api/docs |
| 💻 **Repositorio** | https://github.com/julkpront/videojuegos-favoritos |

---

## 📑 Índice

1. [Qué hace la aplicación](#-qué-hace-la-aplicación)
2. [Tecnologías y servicios](#-tecnologías-y-servicios)
3. [Arquitectura](#-arquitectura)
4. [Estructura del proyecto](#-estructura-del-proyecto)
5. [Base de datos](#-base-de-datos)
6. [API](#-api)
7. [Instalación y ejecución en local](#-instalación-y-ejecución-en-local)
8. [Variables de entorno](#-variables-de-entorno)
9. [Tests](#-tests)
10. [Despliegue](#-despliegue)
11. [Seguridad](#-seguridad)
12. [Limitaciones conocidas y mejoras futuras](#-limitaciones-conocidas-y-mejoras-futuras)
13. [Créditos](#-créditos)

---

## ✨ Qué hace la aplicación

- **Explorar el catálogo** de videojuegos con búsqueda por nombre, filtros por género y plataforma, ordenación y paginación.
- **Ver la ficha** de cada juego: fecha de lanzamiento, valoración de los jugadores, nota de Metacritic, géneros, plataformas y descripción.
- **Crear una cuenta e iniciar sesión.** La sesión se mantiene al recargar la página.
- **Guardar juegos en "Mi estantería"** y quitarlos cuando quieras.
- **Marcar un juego como terminado** o devolverlo a pendiente, y filtrar la estantería por *Todos*, *Pendientes* y *Terminados*.
- **Interfaz completamente en español**, con un diseño propio inspirado en una estantería de cartuchos de videojuegos, adaptado a móvil.

---

## 🧰 Tecnologías y servicios

### Frontend
| Tecnología | Uso |
|---|---|
| React 19 | Interfaz con componentes |
| React Router 7 | Navegación entre pantallas sin recargar |
| Vite 8 | Servidor de desarrollo y compilación |
| CSS propio | Estilos sin librerías (tema de cartuchos) |
| Fetch API | Peticiones a la API (sin axios) |

### Backend
| Tecnología | Uso |
|---|---|
| Node.js + Express 5 | Servidor y API REST |
| PostgreSQL + `pg` | Base de datos relacional con SQL escrito a mano |
| `bcryptjs` | Cifrado de contraseñas |
| `jsonwebtoken` | Sesión con token JWT |
| `express-validator` | Validación de los datos recibidos |
| `helmet`, `cors`, `morgan` | Seguridad, CORS y registro de peticiones |
| `swagger-ui-express` | Documentación interactiva de la API |
| `node:test` + `supertest` | Tests de integración |

### Servicios externos
| Servicio | Para qué |
|---|---|
| [RAWG API](https://rawg.io/apidocs) | Catálogo de videojuegos (búsqueda, fichas, géneros y plataformas) |
| [Render](https://render.com) | Hospeda la API y la base de datos PostgreSQL |
| [Netlify](https://www.netlify.com) | Hospeda el frontend |
| [GitHub](https://github.com) | Control de versiones |
| Postman | Pruebas manuales de la API durante el desarrollo |
| Trello | Seguimiento de las tareas del proyecto |

---

## 🏗️ Arquitectura

El proyecto es un **monorepo** con dos aplicaciones independientes: `frontend` y `backend`. El navegador **nunca** habla con la base de datos ni con RAWG: todo pasa por nuestra API. Así la clave de RAWG y las credenciales se quedan en el servidor.

```
  👤 Usuario (navegador)
          │
          ▼
  ┌─────────────────────────────┐
  │ Frontend · React + Vite     │   Netlify
  └──────────────┬──────────────┘
                 │ fetch + token JWT
                 ▼
  ┌─────────────────────────────┐
  │ API · Node + Express        │   Render
  └───────┬─────────────┬───────┘
          │ SQL (pg)    │ HTTP + clave de RAWG
          ▼             ▼
  ┌──────────────┐  ┌─────────────┐
  │ PostgreSQL   │  │  RAWG API   │
  │ (Render)     │  │ (catálogo)  │
  └──────────────┘  └─────────────┘
```

### Patrón MVC

| Pieza | En este proyecto |
|---|---|
| **Vista** | El frontend de React |
| **Controlador** | `backend/src/controllers/` |
| **Modelo** | `backend/src/models/` (consultas SQL) |
| Capa de servicios | `backend/src/services/` (comunicación con RAWG) |

### Camino de una petición en el backend

```
  Petición
     │
     ▼
  helmet · cors · morgan · json
     │
     ▼
  Ruta ──► verifyToken (rutas privadas) ──► Validación ──► Controlador
                                                                │
                                          ┌─────────────────────┤
                                          ▼                     ▼
                                   Modelo (SQL)          Servicio (RAWG)
                                          └──────────┬──────────┘
                                                     ▼
                                              Respuesta JSON

  Cualquier error ──► errorHandler ──► respuesta con el código adecuado
```

---

## 📁 Estructura del proyecto

```
videojuegos-favoritos/
├── backend/
│   ├── index.js              Arranca el servidor
│   ├── app.js                Construye la aplicación Express
│   ├── .env.example          Plantilla de variables de entorno
│   ├── sql/schema.sql        Tablas de la base de datos
│   ├── test/                 Tests de integración
│   └── src/
│       ├── config/           Variables de entorno y conexión a la base de datos
│       ├── routes/           Direcciones de la API
│       ├── validators/       Reglas de validación
│       ├── middlewares/      verifyToken, validateFields, errorHandler
│       ├── controllers/      Lógica de cada petición
│       ├── models/           Consultas SQL
│       ├── services/         Conexión con RAWG
│       ├── utils/            Expresiones regulares compartidas
│       └── docs/             Descripción de la API (OpenAPI)
├── frontend/
│   ├── index.html
│   ├── .env.example
│   ├── public/               Icono y reglas de redirección de Netlify
│   └── src/
│       ├── components/       Piezas reutilizables
│       ├── pages/            Una por pantalla
│       ├── services/         Peticiones a la API
│       ├── context/          Sesión y favoritos compartidos
│       ├── hooks/            useAuth, useFavorites, usePageTitle
│       ├── utils/            Formatos, traducciones y validaciones
│       └── styles/           CSS propio
└── docs/                     Documentación y capturas de las pruebas
```

---

## 🗄️ Base de datos

PostgreSQL, con tres tablas (definidas en [`backend/sql/schema.sql`](backend/sql/schema.sql)):

```
  users                         games                        favorites
  ┌──────────────────┐          ┌───────────────────┐        ┌─────────────────────────┐
  │ id          PK   │◄────┐    │ rawg_id      PK   │◄───┐   │ id           PK         │
  │ username    UK   │     │    │ title             │    │   │ user_id      FK → users │
  │ email       UK   │     └────┤ image             │    └───┤ game_id      FK → games │
  │ password_hash    │  1 : N   │ release_date      │  1 : N │ completed    boolean    │
  └──────────────────┘          │ rating            │        │ created_at   fecha/hora │
                                └───────────────────┘        │ UNIQUE (user_id, game_id)│
                                                             └─────────────────────────┘
```

- **`users`**: personas registradas. La contraseña **nunca** se guarda en claro, solo su *hash* con bcrypt.
- **`games`**: copia mínima de los juegos que alguien ha guardado. Su identificador es el de RAWG.
- **`favorites`**: tabla intermedia (relación muchos a muchos). Un usuario no puede guardar dos veces el mismo juego (`UNIQUE (user_id, game_id)`).

---

## 🔌 API

Documentación interactiva, con la posibilidad de probar cada ruta: **[/api/docs](https://videojuegos-favoritos-api.onrender.com/api/docs)**.

| Método | Ruta | Descripción | ¿Token? |
|---|---|---|:---:|
| GET | `/api/health` | Comprueba que la API y la base de datos responden | No |
| POST | `/api/auth/register` | Crear una cuenta | No |
| POST | `/api/auth/login` | Iniciar sesión (usuario o correo) | No |
| GET | `/api/auth/me` | Datos del usuario de la sesión | Sí |
| GET | `/api/games` | Buscar juegos (`search`, `genre`, `platform`, `ordering`, `page`) | No |
| GET | `/api/games/filters` | Géneros y plataformas para los filtros | No |
| GET | `/api/games/:rawgId` | Ficha de un juego | No |
| GET | `/api/favorites` | Mis favoritos (`page`, `completed`) | Sí |
| GET | `/api/favorites/ids` | Identificadores de mis favoritos | Sí |
| POST | `/api/favorites` | Añadir un favorito (`{ "rawgId": 3498 }`) | Sí |
| PUT | `/api/favorites/:rawgId` | Marcar como terminado o pendiente (`{ "completed": true }`) | Sí |
| DELETE | `/api/favorites/:rawgId` | Quitar un favorito | Sí |

**Autenticación:** las rutas privadas esperan la cabecera `Authorization: Bearer <token>`. El token se obtiene en el registro o el login y caduca a los 7 días.

**Errores:** siempre en JSON, con la forma `{ "message": "..." }` o, para datos no válidos, `{ "errors": [{ "field": "...", "message": "..." }] }`.

| Código | Significado |
|---|---|
| 400 | Datos no válidos |
| 401 | Falta el token, no es válido o ha caducado |
| 404 | No existe lo que se pide |
| 409 | El dato ya existe (usuario, correo o favorito repetido) |
| 502 | RAWG no responde |
| 500 | Error interno del servidor |

Las capturas de las pruebas manuales hechas con Postman están en la carpeta [`docs/`](docs/).

---

## 🚀 Instalación y ejecución en local

### Requisitos
- **Node.js 22 o superior** (se ha desarrollado con Node 24) y npm
- Una base de datos **PostgreSQL** (local o en Render)
- Una clave gratuita de **RAWG**: [rawg.io/apidocs](https://rawg.io/apidocs)

### 1. Clonar el repositorio
```bash
git clone https://github.com/julkpront/videojuegos-favoritos.git
cd videojuegos-favoritos
```

### 2. Backend
```bash
cd backend
npm install
cp .env.example .env      # en Windows (cmd): copy .env.example .env
```
Edita `.env` con tus valores (ver [Variables de entorno](#-variables-de-entorno)). Después crea las tablas ejecutando el contenido de `sql/schema.sql` en tu base de datos, por ejemplo:
```bash
psql "TU_DATABASE_URL" -f sql/schema.sql
```
Arranca el servidor:
```bash
npm run dev               # con reinicio automático (nodemon)
# o bien
npm start
```
Comprueba que funciona en http://localhost:3000/api/health y consulta la documentación en http://localhost:3000/api/docs.

### 3. Frontend
En otra terminal:
```bash
cd frontend
npm install
cp .env.example .env      # en Windows (cmd): copy .env.example .env
npm run dev
```
Abre http://localhost:5173.

---

## 🔐 Variables de entorno

Los archivos `.env` **no se suben al repositorio**. En cada carpeta hay un `.env.example` como plantilla.

### Backend (`backend/.env`)
| Variable | Descripción |
|---|---|
| `PORT` | Puerto del servidor (3000 por defecto; Render asigna el suyo) |
| `DATABASE_URL` | Cadena de conexión a PostgreSQL |
| `JWT_SECRET` | Texto largo y aleatorio para firmar los tokens |
| `RAWG_API_KEY` | Tu clave de la API de RAWG |
| `FRONTEND_URL` | URL del frontend permitida por CORS (en local, `http://localhost:5173`) |

### Frontend (`frontend/.env`)
| Variable | Descripción |
|---|---|
| `VITE_API_URL` | URL de la API (en local, `http://localhost:3000`) |

> Vite incorpora `VITE_API_URL` **al compilar**, no al abrir la página. Si cambia, hay que volver a desplegar el frontend.

---

## 🧪 Tests

Tests de integración con el ejecutor que incluye Node (`node:test`) y `supertest`. Comprueban la ruta de documentación, el error 404, la validación de datos (400) y la protección con token (401). No necesitan base de datos ni conexión con RAWG.

```bash
cd backend
npm test
```

---

## ☁️ Despliegue

| Parte | Plataforma | Configuración |
|---|---|---|
| Base de datos | Render (PostgreSQL) | Conexión con SSL mediante `DATABASE_URL` |
| API | Render (servicio web) | `npm start`; variables de entorno en el panel |
| Frontend | Netlify | Base `frontend` · comando `npm run build` · publicación `dist` · variable `VITE_API_URL` |

- `frontend/public/_redirects` redirige todas las rutas a `index.html`, para que recargar en una pantalla como `/favorites` funcione.
- En Render, `FRONTEND_URL` debe ser la **URL exacta** de Netlify, sin barra final; si no, el navegador bloquea las peticiones por CORS.
- Cada `push` a la rama de despliegue vuelve a desplegar automáticamente.


---

## 🔒 Seguridad

- Contraseñas cifradas con **bcrypt**; nunca se guardan ni se devuelven en claro.
- Sesión con **JWT firmado** y caducidad de 7 días.
- El usuario se identifica siempre **por el token**, nunca por un dato enviado en el cuerpo de la petición.
- Mensaje de error idéntico para "usuario inexistente" y "contraseña incorrecta".
- Consultas SQL **parametrizadas**, que evitan la inyección SQL.
- **Validación** de todos los datos de entrada, con listas blancas para la ordenación y límites en los identificadores.
- **CORS** restringido al dominio del frontend y cabeceras de seguridad con **helmet**.
- La clave de RAWG y el resto de secretos solo existen en variables de entorno del servidor.
- Los errores internos no revelan detalles al cliente.

---

## 🔭 Limitaciones conocidas y mejoras futuras

**Limitaciones**
- Las **descripciones** de los juegos las ofrece RAWG solo en inglés; la aplicación lo indica en pantalla. También los títulos de los juegos y los nombres propios (Metacritic, PlayStation, Xbox) se muestran como los da RAWG.
- La API gratuita de RAWG tiene un límite mensual de peticiones. Por eso los géneros y plataformas se guardan en memoria y la búsqueda se lanza al pulsar el botón.
- El token se guarda en `localStorage`, lo habitual en proyectos de este nivel pero menos seguro que una cookie `httpOnly`.

**Mejoras futuras**
- Tests con una base de datos de pruebas, que cubran el registro, el acceso y los favoritos completos.
- Límite de intentos de acceso contra la fuerza bruta.
- Cookies `httpOnly` y *refresh token*.
- Tests del frontend.
- Traducción de las descripciones y modo claro/oscuro.

---

## 🙌 Créditos

- Datos e imágenes de videojuegos: **[RAWG](https://rawg.io)** (atribución obligatoria; el enlace aparece en el pie de la aplicación).
- Tipografías: [Chakra Petch](https://fonts.google.com/specimen/Chakra+Petch) y [Manrope](https://fonts.google.com/specimen/Manrope), de Google Fonts.
- Proyecto final individual del curso de Full Stack · 2026.
