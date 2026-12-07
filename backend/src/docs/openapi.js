// Descripción de la API en formato OpenAPI 3.0.
// Swagger UI la convierte en la página interactiva de /api/docs.

const errorResponse = (description) => ({
  description,
  content: {
    "application/json": { schema: { $ref: "#/components/schemas/ApiError" } },
  },
});

const validationResponse = {
  description: "Datos no válidos",
  content: {
    "application/json": {
      schema: { $ref: "#/components/schemas/ValidationError" },
    },
  },
};

const unauthorizedResponse = errorResponse("Falta el token o no es válido");

const openapi = {
  openapi: "3.0.3",
  info: {
    title: "API de Videojuegos Favoritos",
    version: "1.0.0",
    description:
      "API del proyecto final. Permite registrarse, buscar videojuegos (datos de RAWG) y guardar favoritos. " +
      "Para probar las rutas protegidas: inicia sesión en `POST /api/auth/login`, copia el `token` de la respuesta, " +
      "pulsa el botón **Authorize** y pégalo (sin escribir la palabra Bearer).",
  },
  servers: [{ url: "/", description: "Servidor actual" }],
  tags: [
    { name: "Estado", description: "Comprobación de que la API funciona" },
    { name: "Autenticación", description: "Registro, acceso y sesión" },
    { name: "Juegos", description: "Catálogo de videojuegos (RAWG)" },
    { name: "Favoritos", description: "Favoritos del usuario (requieren token)" },
  ],
  paths: {
    "/api/health": {
      get: {
        tags: ["Estado"],
        summary: "Comprobar que la API está activa",
        responses: {
          200: { description: "La API y la base de datos responden" },
          500: {
            description: "La API responde, pero no hay conexión con la base de datos",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    status: { type: "string", example: "error" },
                    database: { type: "string", example: "disconnected" },
                  },
                },
              },
            },
          },
        },
      },
    },

    "/api/auth/register": {
      post: {
        tags: ["Autenticación"],
        summary: "Crear una cuenta",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/RegisterBody" },
            },
          },
        },
        responses: {
          201: {
            description: "Cuenta creada. Devuelve el usuario y su token",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AuthResponse" },
              },
            },
          },
          400: validationResponse,
          409: {
            description: "El nombre de usuario o el correo ya existen. Indica qué campo está repetido",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/ValidationError" },
              },
            },
          },
        },
      },
    },

    "/api/auth/login": {
      post: {
        tags: ["Autenticación"],
        summary: "Iniciar sesión",
        description: "El campo `identifier` puede ser el nombre de usuario o el correo.",
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: { $ref: "#/components/schemas/LoginBody" },
            },
          },
        },
        responses: {
          200: {
            description: "Acceso correcto. Devuelve el usuario y su token",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/AuthResponse" },
              },
            },
          },
          400: validationResponse,
          401: errorResponse("Credenciales incorrectas"),
        },
      },
    },

    "/api/auth/me": {
      get: {
        tags: ["Autenticación"],
        summary: "Datos del usuario de la sesión actual",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Usuario autenticado",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: { user: { $ref: "#/components/schemas/User" } },
                },
              },
            },
          },
          401: unauthorizedResponse,
          404: errorResponse("El usuario ya no existe"),
        },
      },
    },

    "/api/games": {
      get: {
        tags: ["Juegos"],
        summary: "Buscar y listar videojuegos",
        description: "Devuelve 12 juegos por página.",
        parameters: [
          { name: "search", in: "query", description: "Texto a buscar", schema: { type: "string" } },
          { name: "genre", in: "query", description: "Identificador del género (ver /api/games/filters)", schema: { type: "string" } },
          { name: "platform", in: "query", description: "Identificador de la plataforma (ver /api/games/filters)", schema: { type: "string" } },
          { name: "ordering", in: "query", description: "Orden de los resultados, por ejemplo `-rating` o `name`", schema: { type: "string" } },
          { name: "page", in: "query", description: "Número de página", schema: { type: "integer", minimum: 1, default: 1 } },
        ],
        responses: {
          200: {
            description: "Página de juegos",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/GamesPage" },
              },
            },
          },
          400: validationResponse,
          502: errorResponse("RAWG no responde o devuelve un error"),
        },
      },
    },

    "/api/games/filters": {
      get: {
        tags: ["Juegos"],
        summary: "Géneros y plataformas disponibles para filtrar",
        responses: {
          200: {
            description: "Listas de géneros y plataformas",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    genres: { type: "array", items: { $ref: "#/components/schemas/Filter" } },
                    platforms: { type: "array", items: { $ref: "#/components/schemas/Filter" } },
                  },
                },
              },
            },
          },
          502: errorResponse("RAWG no responde o devuelve un error"),
        },
      },
    },

    "/api/games/{rawgId}": {
      get: {
        tags: ["Juegos"],
        summary: "Detalle de un videojuego",
        parameters: [
          { name: "rawgId", in: "path", required: true, description: "Identificador del juego en RAWG", schema: { type: "integer" } },
        ],
        responses: {
          200: {
            description: "Ficha completa del juego",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/GameDetail" },
              },
            },
          },
          400: validationResponse,
          404: errorResponse("El juego no existe"),
          502: errorResponse("RAWG no responde o devuelve un error"),
        },
      },
    },

    "/api/favorites": {
      get: {
        tags: ["Favoritos"],
        summary: "Listar mis favoritos",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "page", in: "query", schema: { type: "integer", minimum: 1, default: 1 } },
          { name: "completed", in: "query", description: "`true` para terminados, `false` para pendientes. Vacío: todos", schema: { type: "boolean" } },
        ],
        responses: {
          200: {
            description: "Página de favoritos",
            content: {
              "application/json": {
                schema: { $ref: "#/components/schemas/FavoritesPage" },
              },
            },
          },
          400: validationResponse,
          401: unauthorizedResponse,
        },
      },
      post: {
        tags: ["Favoritos"],
        summary: "Añadir un juego a mis favoritos",
        security: [{ bearerAuth: [] }],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["rawgId"],
                properties: { rawgId: { type: "integer", example: 3498 } },
              },
            },
          },
        },
        responses: {
          201: {
            description: "Juego añadido a favoritos",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string", example: "Juego añadido a tus favoritos." },
                    rawgId: { type: "integer", example: 3498 },
                  },
                },
              },
            },
          },
          400: validationResponse,
          401: unauthorizedResponse,
          404: errorResponse("El juego no existe en RAWG"),
          409: errorResponse("El juego ya estaba en favoritos"),
          502: errorResponse("RAWG no responde o devuelve un error"),
        },
      },
    },

    "/api/favorites/ids": {
      get: {
        tags: ["Favoritos"],
        summary: "Identificadores de todos mis favoritos",
        description: "Sirve para saber qué corazones pintar como activos en el catálogo.",
        security: [{ bearerAuth: [] }],
        responses: {
          200: {
            description: "Lista de identificadores",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    ids: { type: "array", items: { type: "integer" }, example: [3498, 4200] },
                  },
                },
              },
            },
          },
          401: unauthorizedResponse,
        },
      },
    },

    "/api/favorites/{rawgId}": {
      put: {
        tags: ["Favoritos"],
        summary: "Marcar un favorito como terminado o pendiente",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "rawgId", in: "path", required: true, schema: { type: "integer" } },
        ],
        requestBody: {
          required: true,
          content: {
            "application/json": {
              schema: {
                type: "object",
                required: ["completed"],
                properties: { completed: { type: "boolean", example: true } },
              },
            },
          },
        },
        responses: {
          200: {
            description: "Favorito actualizado",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    rawgId: { type: "integer", example: 3498 },
                    completed: { type: "boolean", example: true },
                  },
                },
              },
            },
          },
          400: validationResponse,
          401: unauthorizedResponse,
          404: errorResponse("Ese juego no está en tus favoritos"),
        },
      },
      delete: {
        tags: ["Favoritos"],
        summary: "Quitar un juego de mis favoritos",
        security: [{ bearerAuth: [] }],
        parameters: [
          { name: "rawgId", in: "path", required: true, schema: { type: "integer" } },
        ],
        responses: {
          200: {
            description: "Favorito eliminado",
            content: {
              "application/json": {
                schema: {
                  type: "object",
                  properties: {
                    message: { type: "string", example: "Juego quitado de tus favoritos." },
                  },
                },
              },
            },
          },
          400: validationResponse,
          401: unauthorizedResponse,
          404: errorResponse("Ese juego no está en tus favoritos"),
        },
      },
    },
  },

  components: {
    securitySchemes: {
      bearerAuth: {
        type: "http",
        scheme: "bearer",
        bearerFormat: "JWT",
        description: "Token que devuelve el registro o el login. Caduca a los 7 días.",
      },
    },
    schemas: {
      RegisterBody: {
        type: "object",
        required: ["username", "email", "password"],
        properties: {
          username: { type: "string", example: "jugador_1", description: "Entre 3 y 20 caracteres: letras, números o guion bajo" },
          email: { type: "string", format: "email", example: "jugador@correo.com" },
          password: { type: "string", format: "password", example: "clave1234", description: "Mínimo 8 caracteres, con al menos una letra y un número" },
        },
      },
      LoginBody: {
        type: "object",
        required: ["identifier", "password"],
        properties: {
          identifier: { type: "string", example: "jugador_1", description: "Nombre de usuario o correo" },
          password: { type: "string", format: "password", example: "clave1234" },
        },
      },
      User: {
        type: "object",
        properties: {
          id: { type: "integer", example: 1 },
          username: { type: "string", example: "jugador_1" },
          email: { type: "string", example: "jugador@correo.com" },
        },
      },
      AuthResponse: {
        type: "object",
        properties: {
          user: { $ref: "#/components/schemas/User" },
          token: { type: "string", example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..." },
        },
      },
      Game: {
        type: "object",
        properties: {
          id: { type: "integer", example: 3498 },
          name: { type: "string", example: "Grand Theft Auto V" },
          image: { type: "string", nullable: true },
          releaseDate: { type: "string", nullable: true, example: "2013-09-17" },
          rating: { type: "number", nullable: true, example: 4.47 },
        },
      },
      GameDetail: {
        allOf: [
          { $ref: "#/components/schemas/Game" },
          {
            type: "object",
            properties: {
              metacritic: { type: "integer", nullable: true, example: 92 },
              description: { type: "string", description: "Descripción original de RAWG (solo en inglés)" },
              website: { type: "string", nullable: true },
              genres: { type: "array", items: { type: "string" }, example: ["Action"] },
              platforms: { type: "array", items: { type: "string" }, example: ["PC", "PlayStation 4"] },
            },
          },
        ],
      },
      GamesPage: {
        type: "object",
        properties: {
          page: { type: "integer", example: 1 },
          totalPages: { type: "integer", example: 40 },
          totalResults: { type: "integer", example: 480 },
          results: { type: "array", items: { $ref: "#/components/schemas/Game" } },
        },
      },
      FavoriteGame: {
        allOf: [
          { $ref: "#/components/schemas/Game" },
          { type: "object", properties: { completed: { type: "boolean", example: false } } },
        ],
      },
      FavoritesPage: {
        type: "object",
        properties: {
          page: { type: "integer", example: 1 },
          totalPages: { type: "integer", example: 2 },
          totalResults: { type: "integer", example: 15 },
          results: { type: "array", items: { $ref: "#/components/schemas/FavoriteGame" } },
        },
      },
      Filter: {
        type: "object",
        properties: {
          id: { type: "integer", example: 4 },
          name: { type: "string", example: "Action" },
        },
      },
      ApiError: {
        type: "object",
        properties: { message: { type: "string", example: "Ruta no encontrada" } },
      },
      ValidationError: {
        type: "object",
        properties: {
          errors: {
            type: "array",
            items: {
              type: "object",
              properties: {
                field: { type: "string", example: "email" },
                message: { type: "string", example: "El correo no es válido" },
              },
            },
          },
        },
      },
    },
  },
};

export default openapi;
