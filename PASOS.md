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

- **Nombres en español, sin tildes ni eñes:** funciones, variables, tablas, columnas, rutas y commits. Solo quedan en inglés las palabras del lenguaje y de las librerías (`async`, `fetch`, `useState`...). Los ganchos propios empiezan por `use` porque React lo exige.
- **Módulos ES en el backend:** se escribe `import` y `export` (no `require`), igual que en React. Se activa con `"type": "module"` en `backend/package.json`.
- **Ramas:** `main` (solo lo entregable), `develop` (trabajo) y `funcionalidad/<nombre>` por cada feature.
- **Al terminar cada feature grande:** commit, push y merge a `develop`. Al final, `develop` pasa a `main`.
- **Commits en español**, con este formato: `funcionalidad: ...`, `arreglo: ...`, `estilos: ...`, `docs: ...`.
- **Secretos:** nunca al repositorio. Van en `.env` (ignorado por git) y se deja un `.env.example`.

---

## 4. Arquitectura

### 4.1 Cómo viaja una petición

```
Navegador (React)
   │  fetch con el token en la cabecera
   ▼
Express: ruta → middlewares (verificarToken, validar) → controlador
                                                         │
                                       ┌─────────────────┴──────────────┐
                                       ▼                                ▼
                              consultas SQL (pg)              servicio de RAWG (fetch)
                                       ▼
                               PostgreSQL (Render)
```

Cada capa hace una sola cosa: la **ruta** decide qué controlador, el **middleware** protege y valida, el **controlador** coordina, la **consulta** habla con la base de datos y el **servicio** habla con RAWG.

### 4.2 Carpetas (un solo repositorio)

```
videojuegos-favoritos/
├─ PASOS.md
├─ README.md
├─ backend/
│  ├─ index.js
│  ├─ .env.example
│  ├─ sql/esquema.sql
│  └─ src/
│     ├─ configuracion/    baseDatos.js, entorno.js
│     ├─ rutas/            autenticacion.rutas.js, juegos.rutas.js, favoritos.rutas.js
│     ├─ controladores/    autenticacion, juegos, favoritos
│     ├─ consultas/        usuarios, juegos, favoritos (SQL)
│     ├─ servicios/        rawg.servicio.js
│     ├─ middlewares/      verificarToken.js, validarCampos.js, manejarErrores.js
│     ├─ validadores/      autenticacion.validadores.js
│     └─ utilidades/       expresionesRegulares.js
└─ frontend/
   └─ src/
      ├─ paginas/          Explorar, DetalleJuego, Favoritos, Acceso, Registro, NoEncontrada
      ├─ componentes/      Cabecera, Pie, TarjetaJuego, FormularioFiltros, Paginacion, RutaProtegida
      ├─ contexto/         ContextoAutenticacion.jsx
      ├─ ganchos/          usePeticion.js, useRetardo.js
      ├─ servicios/        api.js
      ├─ utilidades/       expresionesRegulares.js
      └─ estilos/          reset.css, variables.css, global.css
```

### 4.3 Modelo de datos (PostgreSQL)

```
usuarios   (id PK, nombre_usuario UNIQUE, correo UNIQUE, contrasena_hash)
juegos     (id_rawg PK, titulo, imagen, fecha_lanzamiento, puntuacion)
favoritos  (id PK, usuario_id FK→usuarios, juego_id FK→juegos,
            completado BOOLEAN DEFAULT false, creado_en,
            UNIQUE (usuario_id, juego_id))
```

- **Relaciones:** `usuarios` 1–N `favoritos` y `juegos` 1–N `favoritos`. Entre usuarios y juegos hay una relación N–M a través de `favoritos`.
- **Sin duplicados:** el `UNIQUE (usuario_id, juego_id)` lo garantiza la propia base de datos.
- **`creado_en` (en `favoritos`):** fecha y hora en que se añadió el favorito. La rellena la base de datos sola (`DEFAULT NOW()`) y sirve para ordenar la lista del más reciente al más antiguo.
- **¿Por qué una tabla `juegos`?** Guarda una copia de lo mínimo (título, imagen...) para pintar tus favoritos sin pedirlos a RAWG cada vez.

### 4.4 Rutas de la API

| Método y ruta | Qué hace | ¿Token? |
|---|---|---|
| `POST /api/autenticacion/registro` | Crea un usuario | No |
| `POST /api/autenticacion/acceso` | Inicia sesión y devuelve el token | No |
| `GET /api/autenticacion/yo` | Devuelve el usuario del token | Sí |
| `GET /api/juegos?busqueda=&genero=&plataforma=&ordenar=&pagina=` | Busca juegos en RAWG | No |
| `GET /api/juegos/filtros` | Géneros y plataformas para los desplegables | No |
| `GET /api/juegos/:idRawg` | Detalle de un juego | No |
| `GET /api/favoritos?pagina=&completado=` | Mis favoritos, paginados | Sí |
| `GET /api/favoritos/ids` | Solo los ids, para marcar ⭐ en explorar | Sí |
| `POST /api/favoritos` | Guarda un favorito (sin duplicados) | Sí |
| `PUT /api/favoritos/:idRawg` | Marca o desmarca como completado | Sí |
| `DELETE /api/favoritos/:idRawg` | Quita un favorito | Sí |

### 4.5 Pantallas del frontend

`/` explorar · `/juego/:idRawg` detalle · `/acceso` · `/registro` · `/favoritos` (ruta protegida) · `*` no encontrada.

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

- [ ] **Paso 3. Servidor y base de datos.** Servidor Express, configuración, base de datos en Render, `sql/esquema.sql` con las 3 tablas y la ruta `GET /api/salud`.
  - Rama: `funcionalidad/servidor-base`.
  - **Comprobamos:** `/api/salud` responde y las tablas existen en pgAdmin.
  - **Commit:** `funcionalidad: servidor Express y esquema de la base de datos`
- [ ] **Paso 4. Autenticación.** Registro, acceso y `yo`, con contraseñas cifradas, token JWT, validaciones con regex, middleware `verificarToken` y manejador de errores.
  - Rama: `funcionalidad/autenticacion`.
  - **Comprobamos con Postman:** registro correcto, correo repetido, contraseña débil, acceso correcto e incorrecto, `yo` con y sin token.
  - **Commit:** `funcionalidad: autenticación con JWT y validaciones`

### Bloque C: backend II (juegos y favoritos)

- [ ] **Paso 5. Juegos desde RAWG.** Servicio de RAWG y rutas de `/api/juegos`: búsqueda con filtros, **ordenación**, paginación, detalle y listas de géneros y plataformas.
  - Rama: `funcionalidad/juegos-rawg`.
  - **Comprobamos con tu clave real** (desde mi entorno no puedo llamar a RAWG).
  - **Commit:** `funcionalidad: búsqueda de juegos con filtros, ordenación y paginación`
- [ ] **Paso 6. Favoritos.** Guardar, listar con paginación, listar ids, marcar completado y eliminar.
  - Rama: `funcionalidad/favoritos`.
  - **Comprobamos:** guardar dos veces el mismo juego no duplica, y un usuario no ve los favoritos de otro.
  - **Commit:** `funcionalidad: favoritos y check de completados`

### Bloque D: despliegue de la API y base del frontend

- [ ] **Paso 7. Desplegar la API en Render** (raíz `backend`, variables de entorno y CORS) y probarla en producción.
  - **Commit:** `funcionalidad: despliegue de la API`
- [ ] **Paso 8. Base del frontend.** Vite, React Router, `reset.css`, variables y estilos globales, estructura HTML semántica (cabecera, nav, main y pie con enlace a RAWG), `ContextoAutenticacion` y `servicios/api.js`.
  - Rama: `funcionalidad/frontend-base`.
  - **Commit:** `funcionalidad: base del frontend con rutas, estilos y contexto`

### Bloque E: acceso y explorar

- [ ] **Paso 9. Acceso y registro.** Formularios con regex y mensajes de error, `RutaProtegida` y cabecera que cambia con la sesión.
  - Rama: `funcionalidad/acceso-frontend`.
  - **Commit:** `funcionalidad: acceso y registro en el frontend`
- [ ] **Paso 10. Explorar.** Buscador (con `useRetardo` y `useRef`), filtros de género y plataforma, **ordenación**, paginación y `TarjetaJuego` con la estrella de favorito.
  - Rama: `funcionalidad/explorar`.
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
| API REST con CRUD (GET, POST, PUT, DELETE) | `/api/favoritos` |
| Sin plantillas (Pug, etc.) | Solo se devuelve JSON |
| Paginación | Explorar y favoritos |
| JWT | Paso 4 |
| `useState` | Formularios y filtros |
| `useEffect` | Peticiones HTTP (en `usePeticion`) |
| `useContext` | `ContextoAutenticacion` |
| `useParams` | `DetalleJuego` |
| `useRef` | Foco del buscador |
| Ganchos propios | `usePeticion` y `useRetardo` |
| Enrutamiento y rutas protegidas | React Router y `RutaProtegida` |
| Filtros y ordenación | Explorar |
| Formularios | Acceso y registro |
| `reset.css`, mobile-first, HTML5 semántico | Paso 8 |

**Omitidos por decisión (la rúbrica los trata como ideas opcionales):** tests unitarios y Swagger.

---

## 8. Añadir mejoras si sobra tiempo

Solo cuando todos los pasos estén terminados y desplegados:

1. Pulido visual extra (animaciones, estados de carga más cuidados).
2. Tests unitarios o documentación con Swagger.
3. Cualquier idea nueva que surja por el camino.

Si algún paso (por ejemplo la ordenación o el filtro de completados) se complica, se simplifica primero y se retoma aquí. El CRUD, el JWT, las rutas protegidas, la paginación y el despliegue son lo primero.

---

## 9. Despliegue: variables y trampas

**Variables de entorno del backend:** `PUERTO`, `URL_BASE_DATOS`, `SECRETO_JWT`, `CLAVE_RAWG`, `URL_FRONTEND`.
**Variable del frontend:** `VITE_URL_API`.

- Render duerme la API tras 15 minutos sin tráfico y tarda en despertar. **Ábrela antes de presentar.**
- La base de datos gratuita de Render caduca a los 30 días y solo permite una gratuita. Si la del ejercicio de entries y authors sigue activa, hay que borrarla antes de crear esta.
- En Netlify, las rutas de React necesitan `frontend/public/_redirects` con `/* /index.html 200`, o al recargar da 404.
- El repositorio es público: nada de claves, secretos ni URLs de la base de datos en el código.
