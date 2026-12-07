# Videojuegos favoritos: pasos del proyecto final

---

## 1. Qué hace la app

Una web para explorar videojuegos y guardar tus favoritos.

1. **Autenticación:** registro y acceso de usuarios.
2. **Guardar favoritos:** desde explorar o desde el detalle de un juego.
3. **Mostrar favoritos:** cada usuario ve solo los suyos.
4. **Búsqueda con filtros:** por texto, género y plataforma, con ordenación y paginación.
5. **Check de completados:** se marca como completado un juego que ya está en favoritos.

Los datos de los juegos vienen de la API de RAWG. La clave vive solo en el backend, y la web muestra un enlace a RAWG en el pie (es obligatorio).

---

## 2. Herramientas

| Para qué | Herramienta |
|---|---|
| Frontend | React + Vite, `react-router-dom`, CSS propio (`reset.css`, variables y mobile-first) |
| Backend | Node.js + Express, `pg` (SQL a mano), `jsonwebtoken`, `bcryptjs`, `express-validator`, `cors`, `dotenv`, `morgan`, `helmet`, `nodemon` |
| Base de datos | PostgreSQL en Render |
| Despliegue | API en Render, frontend en Netlify |
| En tu ordenador | Node.js (LTS), Git, VS Code, Postman, pgAdmin |
| Autenticación | Propia, con **JWT**: `bcryptjs` cifra las contraseñas y `jsonwebtoken` crea y comprueba el token. El front guarda el token y lo envía en la cabecera `Authorization: Bearer ...` |
| Cuentas | GitHub, Render, Netlify, RAWG (clave gratuita), Trello |

> **`bcryptjs`:** nunca se guarda una contraseña tal cual en la base de datos; se guarda su "hash" (una huella irreversible). Se usa `bcryptjs` y no `bcrypt` porque está escrito solo en JavaScript y evita problemas de instalación en Windows.
> **`cors`:** el navegador bloquea las peticiones entre dominios distintos. Como el frontend (Netlify) y la API (Render) tienen dominios diferentes, la API debe permitir expresamente el del frontend.

---

## 3. Convenciones

- **Código en inglés, como se hace en el sector:** carpetas, archivos, funciones, variables, tablas y columnas de la base de datos, rutas de la API, campos JSON, variables de entorno y ramas. Las funciones y variables van en `camelCase`, los componentes de React en `PascalCase` y las columnas de la base de datos en `snake_case`. Los ganchos propios empiezan por `use` porque React lo exige.
- **En español:** los comentarios del código, los mensajes que ve la persona en la web, el README, este documento y los commits.
- **Módulos ES en el backend:** se escribe `import` y `export` (no `require`), igual que en React. Se activa con `"type": "module"` en `backend/package.json`.
- **Ramas:** `main` (solo lo entregable), `develop` (trabajo) y `feature/<name>` por cada feature.
- **Al terminar cada feature grande:** commit, push y merge a `develop`. Al final, `develop` pasa a `main`.
- **Commits en español**, con este formato: `funcionalidad: ...`, `arreglo: ...`, `estilos: ...`, `docs: ...`.
- **Secretos:** nunca al repositorio. Van en `.env` (ignorado por git) y se deja un `.env.example`.

---

## 4. Arquitectura

## Registro del proceso

### Cambio de nombres de español a inglés (durante el Paso 4)
- **Qué pasó:** el profesor revisó el proyecto y señaló que la estructura estaba toda en español.
- **Decisión:** pasar a inglés carpetas, archivos, funciones, variables, tablas y columnas de la base de datos, rutas de la API, campos JSON, variables de entorno y ramas. Se mantienen en español los comentarios del código, los mensajes que ve el usuario, el README, los documentos y los commits.
- **Cómo se hizo:** se comprimió el proyecto (sin `node_modules` ni `.env`), se renombró todo y se verificó con pruebas en Postman: registro, duplicado, acceso y `me`.
- **Resultado:** el proyecto quedó coherente. Las equivalencias antes/ahora están en la tabla de `equivalencias-nombres.md`.


### 4.1 Cómo viaja una petición

```
Navegador (React)
   │  fetch con el token en la cabecera
   ▼
Express: route → middlewares (verifyToken, validateFields) → controller
                                                         │
                                       ┌─────────────────┴──────────────┐
                                       ▼                                ▼
                              queries SQL (pg)               servicio de RAWG (fetch)
                                       ▼
                               PostgreSQL (Render)
```

Cada capa hace una sola cosa: la **ruta** decide qué controlador, el **middleware** protege y valida, el **controlador** coordina, la **consulta** habla con la base de datos y el **servicio** habla con RAWG.

### 4.2 Carpetas (un solo repositorio)

```
videojuegos-favoritos/
├─ PASOS.md
├─ README.md
├─ docs/
├─ backend/
│  ├─ index.js
│  ├─ .env.example
│  ├─ sql/schema.sql
│  └─ src/
│     ├─ config/           database.js, env.js
│     ├─ routes/           auth.routes.js, games.routes.js, favorites.routes.js
│     ├─ controllers/      auth, games, favorites
│     ├─ queries/          users, games, favorites (SQL)
│     ├─ services/         rawg.service.js
│     ├─ middlewares/      verifyToken.js, validateFields.js, errorHandler.js
│     ├─ validators/       auth.validators.js
│     └─ utils/            regex.js
└─ frontend/
   └─ src/
      ├─ pages/            Explore, GameDetail, Favorites, Login, Register, NotFound
      ├─ components/       Header, Footer, GameCard, FilterForm, Pagination, ProtectedRoute
      ├─ context/          AuthContext.jsx
      ├─ hooks/            useFetch.js, useDebounce.js
      ├─ services/         api.js
      ├─ utils/            regex.js
      └─ styles/           reset.css, variables.css, global.css
```

### 4.3 Modelo de datos (PostgreSQL)

```
users      (id PK, username UNIQUE, email UNIQUE, password_hash)
games      (rawg_id PK, title, image, release_date, rating)
favorites  (id PK, user_id FK→users, game_id FK→games,
            completed BOOLEAN DEFAULT false, created_at,
            UNIQUE (user_id, game_id))
```

- **Relaciones:** `users` 1–N `favorites` y `games` 1–N `favorites`. Entre usuarios y juegos hay una relación N–M a través de `favorites`.
- **Sin duplicados:** el `UNIQUE (user_id, game_id)` lo garantiza la propia base de datos.
- **`created_at` (en `favorites`):** fecha y hora en que se añadió el favorito. La rellena la base de datos sola (`DEFAULT NOW()`) y sirve para ordenar la lista del más reciente al más antiguo.
- **¿Por qué una tabla `games`?** Guarda una copia de lo mínimo (título, imagen...) para pintar tus favoritos sin pedirlos a RAWG cada vez.

### 4.4 Rutas de la API

| Método y ruta | Qué hace | ¿Token? |
|---|---|---|
| `POST /api/auth/register` | Crea un usuario | No |
| `POST /api/auth/login` | Inicia sesión y devuelve el token | No |
| `GET /api/auth/me` | Devuelve el usuario del token | Sí |
| `GET /api/games?search=&genre=&platform=&ordering=&page=` | Busca juegos en RAWG | No |
| `GET /api/games/filters` | Géneros y plataformas para los desplegables | No |
| `GET /api/games/:rawgId` | Detalle de un juego | No |
| `GET /api/favorites?page=&completed=` | Mis favoritos, paginados | Sí |
| `GET /api/favorites/ids` | Solo los ids, para marcar ⭐ en explorar | Sí |
| `POST /api/favorites` | Guarda un favorito (sin duplicados) | Sí |
| `PUT /api/favorites/:rawgId` | Marca o desmarca como completado | Sí |
| `DELETE /api/favorites/:rawgId` | Quita un favorito | Sí |
| `GET /api/health` | Comprueba que el servidor y la base de datos responden | No |

Campos JSON del cuerpo: registro `username`, `email`, `password`; acceso `identifier` (usuario o correo) y `password`. Las respuestas de error llevan `message`, o `errors` con una lista de `{ field, message }`.

### 4.5 Pantallas del frontend

`/` explorar · `/game/:rawgId` detalle · `/login` · `/register` · `/favorites` (ruta protegida) · `*` no encontrada.

### 4.6 Validaciones con regex (las mismas en front y back)

- Nombre de usuario: `^[a-zA-Z0-9_]{3,20}$`
- Correo: `^[^\s@]+@[^\s@]+\.[^\s@]+$`
- Contraseña (mínimo 8, con letra y número): `^(?=.*[A-Za-z])(?=.*\d).{8,}$`

---

## 5. Plan paso a paso

Marca cada casilla al terminar. Cada paso con **Commit** acaba con commit, push y merge a `develop`.

### Bloque A: preparación y fase 1

- [ ] **Paso 1. Preparativos**
  - [ ] Crear el repositorio público `videojuegos-favoritos`, clonarlo y crear la rama `develop`.
  - [ ] Crear las carpetas `backend/` y `frontend/`, el `.gitignore` y un `README.md` base.
  - [ ] Crear el tablero mínimo de Trello (ver apartado 6).
  - [ ] Conseguir la clave de RAWG y tener cuentas en Render y Netlify.
  - **Commit:** `docs: estructura inicial, PASOS.md y README base`
- [ ] **Paso 2. Fase 1 para los profesores:** idea y funcionalidades, modelo de datos (apartado 4.3) y bocetos de las 5 pantallas. Enviar por el campus virtual y añadir la idea a tu tarjeta de Trello.
  - **Commit:** `docs: fase 1 (idea, modelado de datos y bocetos)`

### Bloque B: backend I (servidor y autenticación)

- [ ] **Paso 3. Servidor y base de datos.** Servidor Express, configuración, base de datos en Render, `sql/schema.sql` con las 3 tablas y la ruta `GET /api/health`.
  - Rama: `feature/server-base`.
  - **Comprobamos:** `/api/health` responde y las tablas existen en pgAdmin.
  - **Commit:** `funcionalidad: servidor Express y esquema de la base de datos`
- [ ] **Paso 4. Autenticación.** Registro, acceso y `me`, con contraseñas cifradas, token JWT, validaciones con regex, middleware `verifyToken` y manejador de errores.
  - Rama: `feature/authentication`.
  - **Comprobamos con Postman:** registro correcto, correo repetido, contraseña débil, acceso correcto e incorrecto, `me` con y sin token.
  - **Commit:** `funcionalidad: autenticación con JWT y validaciones`

### Bloque C: backend II (juegos y favoritos)

- [ ] **Paso 5. Juegos desde RAWG.** Servicio de RAWG y rutas de `/api/games`: búsqueda con filtros, **ordenación**, paginación, detalle y listas de géneros y plataformas.
  - Rama: `feature/rawg-games`.
  - **Comprobamos con tu clave real** (desde mi entorno no puedo llamar a RAWG).
  - **Commit:** `funcionalidad: búsqueda de juegos con filtros, ordenación y paginación`
- [ ] **Paso 6. Favoritos.** Guardar, listar con paginación, listar ids, marcar completado y eliminar.
  - Rama: `feature/favorites`.
  - **Comprobamos:** guardar dos veces el mismo juego no duplica, y un usuario no ve los favoritos de otro.
  - **Commit:** `funcionalidad: favoritos y check de completados`

### Bloque D: despliegue de la API y base del frontend

- [ ] **Paso 7. Desplegar la API en Render** (raíz `backend`, variables de entorno y CORS) y probarla en producción.
  - **Commit:** `funcionalidad: despliegue de la API`
- [ ] **Paso 8. Base del frontend.** Vite, React Router, `reset.css`, variables y estilos globales, estructura HTML semántica (cabecera, nav, main y pie con enlace a RAWG), `AuthContext` y `services/api.js`.
  - Rama: `feature/frontend-base`.
  - **Commit:** `funcionalidad: base del frontend con rutas, estilos y contexto`

### Bloque E: acceso y explorar

- [ ] **Paso 9. Acceso y registro.** Formularios con regex y mensajes de error, `ProtectedRoute` y cabecera que cambia con la sesión.
  - Rama: `feature/frontend-auth`.
  - **Commit:** `funcionalidad: acceso y registro en el frontend`
- [ ] **Paso 10. Explorar.** Buscador (con `useDebounce` y `useRef`), filtros de género y plataforma, **ordenación**, paginación y `GameCard` con la estrella de favorito.
  - Rama: `feature/explore`.
  - **Commit:** `funcionalidad: explorar con filtros, ordenación y paginación`

### Bloque F: detalle y favoritos

- [ ] **Paso 11. Detalle del juego** (`useParams`) con botón de favorito.
  - **Commit:** `funcionalidad: detalle del juego`
- [ ] **Paso 12. Favoritos.** Lista paginada, check de completado, filtro (todos / completados) y eliminar.
  - **Commit:** `funcionalidad: página de favoritos con completados`
- [ ] **Paso 13. Pulido mobile-first,** estados vacíos y mensajes de error.
  - **Commit:** `estilos: pulido mobile-first y estados vacíos`

### Bloque G: cierre y entrega

- [ ] **Paso 14. Desplegar el frontend en Netlify** (`_redirects` para las rutas y variable con la URL de la API) y probar todo en producción.
- [ ] **Paso 15. README final** (qué es, cómo ejecutarlo, tecnologías, enlaces).
- [ ] **Paso 16. Presentación PPT** (unas 10 diapositivas).
- [ ] **Paso 17. Entrega:** merge de `develop` a `main`, comprobar que el repositorio es público y enviar las URLs de GitHub y del despliegue.

---

## 6. Trello mínimo

Un tablero con 3 columnas: **Por hacer**, **Haciendo** y **Hecho**. Una tarjeta por cada paso del apartado 5 (los pasos 1 a 17), con el nombre del paso. Se mueven a medida que se avanza. Sirve para el requisito de Trello y para la presentación.

---

## 7. Requisitos del enunciado y dónde se cumplen

| Requisito | Dónde |
|---|---|
| Git con ramas y commits | Apartado 3 |
| README documentado | Pasos 1 y 15 |
| Trello | Apartado 6 |
| Validaciones con regex | Apartado 4.6, en front y back |
| Despliegue | Pasos 7 y 14 |
| React + Express | `frontend/` y `backend/` |
| SQL con relaciones (2 o más) | Apartado 4.3 |
| API REST con CRUD (GET, POST, PUT, DELETE) | `/api/favorites` |
| Sin plantillas (Pug, etc.) | Solo se devuelve JSON |
| Paginación | Explorar y favoritos |
| JWT | Paso 4 |
| `useState` | Formularios y filtros |
| `useEffect` | Peticiones HTTP (en `useFetch`) |
| `useContext` | `AuthContext` |
| `useParams` | `GameDetail` |
| `useRef` | Foco del buscador |
| Ganchos propios | `useFetch` y `useDebounce` |
| Enrutamiento y rutas protegidas | React Router y `ProtectedRoute` |
| Filtros y ordenación | Explorar |
| Formularios | Acceso y registro |
| `reset.css`, mobile-first, HTML5 semántico | Paso 8 |

**Omitidos por decisión (la rúbrica los trata como ideas opcionales):** tests unitarios.

---

## 8. Añadir mejoras si sobra tiempo

Solo cuando todos los pasos estén terminados y desplegados:

1. Prioridad máxima: documentar la API con Swagger
Es la primera mejora que se implementará al terminar el proyecto.
- Instalar `swagger-ui-express` y una librería para describir las rutas (OpenAPI).
- Publicar la documentación en `/api-docs`, con todas las rutas, parámetros y respuestas.
- Dejar la URL de la documentación en el README final.
2. Pulido visual extra (animaciones, estados de carga más cuidados).
3. Cualquier idea nueva que surja por el camino.

Si algún paso (por ejemplo la ordenación o el filtro de completados) se complica, se simplifica primero y se retoma aquí. El CRUD, el JWT, las rutas protegidas, la paginación y el despliegue son lo primero.

---

## 9. Despliegue: variables y trampas

**Variables de entorno del backend:** `PORT`, `DATABASE_URL`, `JWT_SECRET`, `RAWG_API_KEY`, `FRONTEND_URL`.
**Variable del frontend:** `VITE_URL_API`.

- Render duerme la API tras 15 minutos sin tráfico y tarda en despertar. **Ábrela antes de presentar.**
- La base de datos gratuita de Render caduca a los 30 días y solo permite una gratuita. Si la del ejercicio de entries y authors sigue activa, hay que borrarla antes de crear esta.
- En Netlify, las rutas de React necesitan `frontend/public/_redirects` con `/* /index.html 200`, o al recargar da 404.
- El repositorio es público: nada de claves, secretos ni URLs de la base de datos en el código.
