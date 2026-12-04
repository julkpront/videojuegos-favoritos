import { body, param, query } from "express-validator";

// El id de RAWG se guarda como INTEGER en PostgreSQL: este es su valor máximo.
// Con este límite evitamos que un número enorme llegue a la base de datos y dé error.
const maxId = 2147483647;

// Validaciones de GET /api/favorites
export const validateListFavorites = [
  query("page")
    .optional({ values: "falsy" })
    .isInt({ min: 1 })
    .withMessage("La página debe ser un número entero mayor que 0."),
  query("completed")
    .optional({ values: "falsy" })
    .isIn(["true", "false"])
    .withMessage("El filtro de completados debe ser true o false."),
];

// Validación de POST /api/favorites (el id viaja en el cuerpo)
export const validateAddFavorite = [
  body("rawgId")
    .isInt({ min: 1, max: maxId })
    .withMessage("El identificador del juego no es válido."),
];

// Validación del id en la ruta (DELETE /api/favorites/:rawgId)
export const validateFavoriteId = [
  param("rawgId")
    .isInt({ min: 1, max: maxId })
    .withMessage("El identificador del juego no es válido."),
];

// Validaciones de PUT /api/favorites/:rawgId
export const validateUpdateFavorite = [
  ...validateFavoriteId,
  body("completed")
    .custom((value) => typeof value === "boolean")
    .withMessage("El campo completed debe ser true o false."),
];