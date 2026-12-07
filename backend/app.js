import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import swaggerUi from "swagger-ui-express";
import { env } from "./src/config/env.js";
import { checkConnection } from "./src/config/database.js";
import openapi from "./src/docs/openapi.js";
import authRoutes from "./src/routes/auth.routes.js";
import gamesRoutes from "./src/routes/games.routes.js";
import favoritesRoutes from "./src/routes/favorites.routes.js";
import { notFound, errorHandler } from "./src/middlewares/errorHandler.js";

// Aquí solo se construye la aplicación. Arrancarla (listen) se hace en index.js,
// así los tests pueden usar la aplicación sin abrir un puerto.
const app = express();

// Documentación de la API (Swagger). Va antes del helmet global porque la
// política de seguridad por defecto bloquea los scripts de la página de Swagger.
// Solo en esta ruta se desactiva esa política; el resto de la API sigue protegida.
app.use(
  "/api/docs",
  helmet({ contentSecurityPolicy: false }),
  swaggerUi.serve,
  swaggerUi.setup(openapi, {
    customSiteTitle: "Documentación - Videojuegos Favoritos",
  })
);

// Middlewares: se ejecutan en este orden con cada petición
app.use(helmet());
app.use(cors({ origin: env.frontendUrl }));
// Durante los tests no se escribe el registro de peticiones para no ensuciar la salida
if (process.env.NODE_ENV !== "test") {
  app.use(morgan("dev"));
}
app.use(express.json());

// Ruta de comprobación: ¿vive el servidor y responde la base de datos?
app.get("/api/health", async (req, res) => {
  try {
    const time = await checkConnection();
    res.json({ status: "ok", database: "connected", time });
  } catch (error) {
    console.error("Error al comprobar la base de datos:", error.message);
    res.status(500).json({ status: "error", database: "disconnected" });
  }
});

// Rutas de la API: cada grupo cuelga de su prefijo (/api/auth, /api/games, /api/favorites)
app.use("/api/auth", authRoutes);
app.use("/api/games", gamesRoutes);
app.use("/api/favorites", favoritesRoutes);

// Siempre al final: primero "ruta no encontrada" y después el manejador de errores
app.use(notFound);
app.use(errorHandler);

export default app;
