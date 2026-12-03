import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { env } from "./src/config/env.js";
import { checkConnection } from "./src/config/database.js";
import authRoutes from "./src/routes/auth.routes.js";
import gamesRoutes from "./src/routes/games.routes.js";
import { notFound, errorHandler } from "./src/middlewares/errorHandler.js";

const app = express();

// Middlewares: se ejecutan en este orden con cada petición
app.use(helmet());
app.use(cors({ origin: env.frontendUrl }));
app.use(morgan("dev"));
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

// Rutas de la API: cada grupo cuelga de su prefijo (/api/auth, /api/games)
app.use("/api/auth", authRoutes);
app.use("/api/games", gamesRoutes);

// Siempre al final: primero "ruta no encontrada" y después el manejador de errores
app.use(notFound);
app.use(errorHandler);

// Arrancamos el servidor
app.listen(env.port, () => {
  console.log(`Servidor escuchando en http://localhost:${env.port}`);
});
