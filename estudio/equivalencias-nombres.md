# Equivalencias de nombres (español → inglés)

Durante el desarrollo se decidió escribir todo el código en inglés, que es lo habitual en el sector, y dejar en español los comentarios, los mensajes que ve la persona en la web, el README, los documentos y los commits. Esta tabla recoge lo que cambió y sirve para entender cada nombre.

## Carpetas y archivos del backend

| Antes | Ahora |
|---|---|
| `src/configuracion/` | `src/config/` |
| `src/configuracion/entorno.js` | `src/config/env.js` |
| `src/configuracion/baseDatos.js` | `src/config/database.js` |
| `src/rutas/autenticacion.rutas.js` | `src/routes/auth.routes.js` |
| `src/controladores/autenticacion.controlador.js` | `src/controllers/auth.controller.js` |
| `src/consultas/usuarios.consultas.js` | `src/queries/users.queries.js` |
| `src/middlewares/verificarToken.js` | `src/middlewares/verifyToken.js` |
| `src/middlewares/validarCampos.js` | `src/middlewares/validateFields.js` |
| `src/middlewares/manejarErrores.js` | `src/middlewares/errorHandler.js` |
| `src/validadores/autenticacion.validadores.js` | `src/validators/auth.validators.js` |
| `src/utilidades/expresionesRegulares.js` | `src/utils/regex.js` |
| `sql/esquema.sql` | `sql/schema.sql` |
| script `desarrollo` | script `dev` (`npm run dev`) |

## Funciones y variables

| Antes | Ahora |
|---|---|
| `entorno` | `env` |
| `puerto`, `urlBaseDatos`, `secretoJwt`, `claveRawg`, `urlFrontend` | `port`, `databaseUrl`, `jwtSecret`, `rawgApiKey`, `frontendUrl` |
| `grupoConexiones` | `pool` |
| `comprobarConexion` | `checkConnection` |
| `crearUsuario` | `createUser` |
| `buscarParaRegistro` | `findByUsernameOrEmail` |
| `buscarParaAcceso` | `findForLogin` |
| `buscarPorId` | `findById` |
| `registrar` / `acceder` / `yo` | `register` / `login` / `me` |
| `crearToken`, `rondasCifrado` | `createToken`, `saltRounds` |
| `verificarToken`, `validarCampos` | `verifyToken`, `validateFields` |
| `rutaNoEncontrada`, `manejarErrores` | `notFound`, `errorHandler` |
| `validarRegistro`, `validarAcceso` | `validateRegister`, `validateLogin` |
| `patronNombreUsuario`, `patronCorreo`, `patronContrasena` | `usernamePattern`, `emailPattern`, `passwordPattern` |
| `aplicacion` | `app` |
| `peticion`, `respuesta`, `siguiente` | `req`, `res`, `next` |
| `peticion.usuarioId` | `req.userId` |

## Base de datos

| Antes | Ahora |
|---|---|
| tabla `usuarios` | `users` |
| `nombre_usuario`, `correo`, `contrasena_hash` | `username`, `email`, `password_hash` |
| tabla `juegos` | `games` |
| `id_rawg`, `titulo`, `imagen`, `fecha_lanzamiento`, `puntuacion` | `rawg_id`, `title`, `image`, `release_date`, `rating` |
| tabla `favoritos` | `favorites` |
| `usuario_id`, `juego_id`, `completado`, `creado_en` | `user_id`, `game_id`, `completed`, `created_at` |

## Rutas de la API y campos JSON

| Antes | Ahora |
|---|---|
| `/api/salud` | `/api/health` |
| `/api/autenticacion/registro` | `/api/auth/register` |
| `/api/autenticacion/acceso` | `/api/auth/login` |
| `/api/autenticacion/yo` | `/api/auth/me` |
| `/api/juegos`, `/api/favoritos` | `/api/games`, `/api/favorites` |
| `nombreUsuario`, `correo`, `contrasena` | `username`, `email`, `password` |
| `identificador` | `identifier` |
| `errores: [{ campo, mensaje }]` | `errors: [{ field, message }]` |
| `mensaje` | `message` |
| `usuario` | `user` |

## Variables de entorno

| Antes | Ahora |
|---|---|
| `PUERTO` | `PORT` |
| `URL_BASE_DATOS` | `DATABASE_URL` |
| `SECRETO_JWT` | `JWT_SECRET` |
| `CLAVE_RAWG` | `RAWG_API_KEY` |
| `URL_FRONTEND` | `FRONTEND_URL` |

`PORT` y `DATABASE_URL` son los nombres estándar que usan Render y casi todas las plataformas de despliegue.

## Frontend (aún no escrito, ya con los nombres definitivos)

| Antes | Ahora |
|---|---|
| `paginas`, `componentes`, `contexto`, `ganchos`, `servicios`, `utilidades`, `estilos` | `pages`, `components`, `context`, `hooks`, `services`, `utils`, `styles` |
| `Explorar`, `DetalleJuego`, `Favoritos`, `Acceso`, `Registro`, `NoEncontrada` | `Explore`, `GameDetail`, `Favorites`, `Login`, `Register`, `NotFound` |
| `Cabecera`, `Pie`, `TarjetaJuego`, `FormularioFiltros`, `Paginacion`, `RutaProtegida` | `Header`, `Footer`, `GameCard`, `FilterForm`, `Pagination`, `ProtectedRoute` |
| `ContextoAutenticacion` | `AuthContext` |
| `usePeticion`, `useRetardo` | `useFetch`, `useDebounce` |
| rutas `/juego/:idRawg`, `/acceso`, `/registro`, `/favoritos` | `/game/:rawgId`, `/login`, `/register`, `/favorites` |

## Qué no cambia

Las palabras que vienen del lenguaje o de las librerías no se traducen ni se pueden cambiar: `import`, `export`, `async`, `await`, `fetch`, `.json()`, `.status()`, `req.body`, `useState`, `useEffect`...
