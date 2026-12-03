import {
  getGameDetail,
  getGenres,
  getPlatforms,
  searchGames,
} from "../services/rawg.service.js";

// Juegos que mostramos por página. Lo fija el servidor, no el usuario.
const pageSize = 12;

// GET /api/games?search=&genre=&platform=&ordering=&page=
export async function listGames(req, res, next) {
  try {
    const { search, genre, platform, ordering } = req.query;

    // Los datos de la URL llegan como texto: pasamos la página a número
    const page = Number(req.query.page) || 1;

    const result = await searchGames({
      search,
      genre,
      platform,
      ordering,
      page,
      pageSize,
    });

    res.json(result);
  } catch (error) {
    next(error);
  }
}

// GET /api/games/filters
export async function getFilters(req, res, next) {
  try {
    const genres = await getGenres();
    const platforms = await getPlatforms();

    res.json({ genres, platforms });
  } catch (error) {
    next(error);
  }
}

// GET /api/games/:rawgId
export async function getGame(req, res, next) {
  try {
    const game = await getGameDetail(req.params.rawgId);

    res.json(game);
  } catch (error) {
    next(error);
  }
}