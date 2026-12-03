import { param, query } from "express-validator";

// Ordenaciones que aceptamos. El guion delante significa "de mayor a menor".
// Cualquier otro valor se rechaza antes de llegar a RAWG.
const allowedOrderings = [
  "name", "-name",
  "released", "-released",
  "added", "-added",
  "rating", "-rating",
  "metacritic", "-metacritic",
];

// Validaciones de GET /api/games (todos los parámetros son opcionales)
export const validateSearchGames = [
  query("search")
    .optional()
    .trim()
    .isLength({ max: 100 })
    .withMessage("La búsqueda no puede superar los 100 caracteres."),
  query("genre")
    .optional({ values: "falsy" })
    .isInt({ min: 1 })
    .withMessage("El género no es válido."),
  query("platform")
    .optional({ values: "falsy" })
    .isInt({ min: 1 })
    .withMessage("La plataforma no es válida."),
  query("ordering")
    .optional({ values: "falsy" })
    .isIn(allowedOrderings)
    .withMessage("La ordenación no es válida."),
  query("page")
    .optional({ values: "falsy" })
    .isInt({ min: 1 })
    .withMessage("La página debe ser un número entero mayor que 0."),
];

// Validación de GET /api/games/:rawgId
export const validateGameId = [
  param("rawgId")
    .isInt({ min: 1 })
    .withMessage("El identificador del juego no es válido."),
];