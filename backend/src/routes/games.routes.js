import { Router } from "express";
import {
  getFilters,
  getGame,
  listGames,
} from "../controllers/games.controller.js";
import { validateFields } from "../middlewares/validateFields.js";
import {
  validateGameId,
  validateSearchGames,
} from "../validators/games.validators.js";

const gamesRoutes = Router();

// Búsqueda con filtros, ordenación y paginación
gamesRoutes.get("/", validateSearchGames, validateFields, listGames);

// Géneros y plataformas para los desplegables.
// Va ANTES de "/:rawgId" para que "filters" no se tome por un id.
gamesRoutes.get("/filters", getFilters);

// Detalle de un juego
gamesRoutes.get("/:rawgId", validateGameId, validateFields, getGame);

export default gamesRoutes;