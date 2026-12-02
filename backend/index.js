import express from "express";
import cors from "cors";
import helmet from "helmet";
import morgan from "morgan";
import { entorno } from "./src/configuracion/entorno.js";
import { comprobarConexion } from "./src/configuracion/baseDatos.js";

const aplicacion = express();

// Middlewares: se ejecutan en este orden con cada petición
aplicacion.use(helmet());
aplicacion.use(cors({ origin: entorno.urlFrontend }));
aplicacion.use(morgan("dev"));
aplicacion.use(express.json());

// Ruta de comprobación: ¿vive el servidor y responde la base de datos?
aplicacion.get("/api/salud", async (peticion, respuesta) => {
  try {
    const ahora = await comprobarConexion();
    respuesta.json({ estado: "ok", baseDatos: "conectada", hora: ahora });
  } catch (error) {
    console.error("Error al comprobar la base de datos:", error.message);
    respuesta.status(500).json({ estado: "error", baseDatos: "sin conexion" });
  }
});

// Arrancamos el servidor
aplicacion.listen(entorno.puerto, () => {
  console.log(`Servidor escuchando en http://localhost:${entorno.puerto}`);
});