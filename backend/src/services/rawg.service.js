import { env } from "../config/env.js";

const rawgUrl = "https://api.rawg.io/api";

// Géneros y plataformas casi nunca cambian: los guardamos en memoria
// la primera vez para no gastar peticiones de nuestro límite mensual en RAWG.
let genresCache = null;
let platformsCache = null;

// Hace una petición a RAWG añadiendo siempre nuestra clave.
// La clave vive solo en el backend: el navegador nunca la ve.
async function requestRawg(path, params = {}) {
  const url = new URL(`${rawgUrl}${path}`);
  url.searchParams.set("key", env.rawgApiKey);

  // Añadimos solo los parámetros que traen valor
  for (const [name, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") {
      url.searchParams.set(name, value);
    }
  }

  const response = await fetch(url);

  if (!response.ok) {
    const error = new Error(`RAWG respondió con el estado ${response.status}`);
    error.rawgStatus = response.status;
    throw error;
  }

  return response.json();
}

// Se queda solo con los datos que necesita nuestra aplicación
function simplifyGame(game) {
  return {
    id: game.id,
    name: game.name,
    image: game.background_image,
    releaseDate: game.released,
    rating: game.rating,
  };
}

// Busca juegos con filtros, ordenación y paginación
export async function searchGames({ search, genre, platform, ordering, page, pageSize }) {
  const data = await requestRawg("/games", {
    search,
    genres: genre,
    parent_platforms: platform,
    ordering,
    page,
    page_size: pageSize,
  });

  return {
    page,
    totalPages: Math.ceil(data.count / pageSize),
    totalResults: data.count,
    results: data.results.map(simplifyGame),
  };
}

// Devuelve el detalle de un juego a partir de su id de RAWG
export async function getGameDetail(rawgId) {
  const game = await requestRawg(`/games/${rawgId}`);

  return {
    // Los datos básicos, igual que en la lista
    ...simplifyGame(game),
    metacritic: game.metacritic,
    description: game.description_raw,
    website: game.website,
    genres: (game.genres || []).map((genre) => genre.name),
    platforms: (game.platforms || []).map((item) => item.platform.name),
  };
}

// Lista de géneros para el desplegable de filtros
export async function getGenres() {
  if (!genresCache) {
    const data = await requestRawg("/genres", { page_size: 50 });
    genresCache = data.results.map((genre) => ({ id: genre.id, name: genre.name }));
  }
  return genresCache;
}

// Lista de plataformas "padre" (PlayStation, Xbox, PC...) para el desplegable
export async function getPlatforms() {
  if (!platformsCache) {
    const data = await requestRawg("/platforms/lists/parents", { page_size: 50 });
    platformsCache = data.results.map((platform) => ({ id: platform.id, name: platform.name }));
  }
  return platformsCache;
}