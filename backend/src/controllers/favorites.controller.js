import {
  addFavorite,
  countFavorites,
  findFavoriteIds,
  findFavorites,
  removeFavorite,
  setCompleted,
} from "../models/favorites.model.js";
import { gameExists, saveGame } from "../models/games.model.js";
import { getGameDetail } from "../services/rawg.service.js";

// Favoritos que mostramos por página. Lo fija el servidor, no el usuario.
const pageSize = 12;

// GET /api/favorites?page=&completed=
export async function listFavorites(req, res, next) {
  try {
    const page = Number(req.query.page) || 1;

    // Los datos de la URL llegan como texto: pasamos completed a true, false
    // o null (null = sin filtrar)
    let completed = null;
    if (req.query.completed === "true") {
      completed = true;
    }
    if (req.query.completed === "false") {
      completed = false;
    }

    // Cuántos favoritos nos saltamos según la página
    const offset = (page - 1) * pageSize;

    const total = await countFavorites(req.userId, completed);
    const results = await findFavorites(req.userId, completed, pageSize, offset);

    res.json({
      page,
      totalPages: Math.ceil(total / pageSize),
      totalResults: total,
      results,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/favorites/ids
export async function listFavoriteIds(req, res, next) {
  try {
    const ids = await findFavoriteIds(req.userId);

    res.json({ ids });
  } catch (error) {
    next(error);
  }
}

// POST /api/favorites   (cuerpo: { "rawgId": 3498 })
export async function createFavorite(req, res, next) {
  try {
    const rawgId = Number(req.body.rawgId);

    // Si el juego aún no está en nuestra base de datos, lo pedimos a RAWG
    // y lo guardamos: así los datos siempre vienen de RAWG, no del navegador.
    const alreadySaved = await gameExists(rawgId);
    if (!alreadySaved) {
      const game = await getGameDetail(rawgId);
      await saveGame(game);
    }

    // El usuario sale del token (req.userId), nunca del cuerpo de la petición
    const favorite = await addFavorite(req.userId, rawgId);
    if (!favorite) {
      return res.status(409).json({ message: "Este juego ya está en tus favoritos." });
    }

    res.status(201).json({ message: "Juego añadido a tus favoritos.", rawgId });
  } catch (error) {
    next(error);
  }
}

// PUT /api/favorites/:rawgId   (cuerpo: { "completed": true })
export async function updateFavorite(req, res, next) {
  try {
    const rawgId = Number(req.params.rawgId);

    const updated = await setCompleted(req.userId, rawgId, req.body.completed);
    if (!updated) {
      return res.status(404).json({ message: "Ese juego no está en tus favoritos." });
    }

    res.json({ rawgId, completed: updated.completed });
  } catch (error) {
    next(error);
  }
}

// DELETE /api/favorites/:rawgId
export async function deleteFavorite(req, res, next) {
  try {
    const rawgId = Number(req.params.rawgId);

    const removed = await removeFavorite(req.userId, rawgId);
    if (!removed) {
      return res.status(404).json({ message: "Ese juego no está en tus favoritos." });
    }

    res.json({ message: "Juego quitado de tus favoritos." });
  } catch (error) {
    next(error);
  }
}