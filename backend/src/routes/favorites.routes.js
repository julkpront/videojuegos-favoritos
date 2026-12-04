import { Router } from "express";
import {
  createFavorite,
  deleteFavorite,
  listFavoriteIds,
  listFavorites,
  updateFavorite,
} from "../controllers/favorites.controller.js";
import { validateFields } from "../middlewares/validateFields.js";
import { verifyToken } from "../middlewares/verifyToken.js";
import {
  validateAddFavorite,
  validateFavoriteId,
  validateListFavorites,
  validateUpdateFavorite,
} from "../validators/favorites.validators.js";

const favoritesRoutes = Router();

// Todas las rutas de favoritos son privadas: primero se comprueba el token
favoritesRoutes.use(verifyToken);

// Lista de mis favoritos, con paginación y filtro de completados
favoritesRoutes.get("/", validateListFavorites, validateFields, listFavorites);

// Solo los ids de mis favoritos (para marcar los juegos de la búsqueda)
favoritesRoutes.get("/ids", listFavoriteIds);

// Añadir un favorito
favoritesRoutes.post("/", validateAddFavorite, validateFields, createFavorite);

// Marcar o desmarcar como completado
favoritesRoutes.put("/:rawgId", validateUpdateFavorite, validateFields, updateFavorite);

// Quitar un favorito
favoritesRoutes.delete("/:rawgId", validateFavoriteId, validateFields, deleteFavorite);

export default favoritesRoutes;