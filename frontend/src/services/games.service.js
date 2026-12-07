import { request } from "./apiClient.js";

// GET /api/games?search=&genre=&platform=&ordering=&page=
// -> { page, totalPages, totalResults, results: [...] }
export async function searchGames({ search, genre, platform, ordering, page }) {
  try {
    return await request("/api/games", {
      params: { search, genre, platform, ordering, page },
    });
  } catch (error) {
    console.error("Error en searchGames:", error.message);
    throw error;
  }
}

// GET /api/games/filters  ->  { genres: [...], platforms: [...] }
export async function getFilters() {
  try {
    return await request("/api/games/filters");
  } catch (error) {
    console.error("Error en getFilters:", error.message);
    throw error;
  }
}

// GET /api/games/:rawgId  ->  detalle completo del juego
export async function getGameDetail(rawgId) {
  try {
    return await request(`/api/games/${rawgId}`);
  } catch (error) {
    console.error("Error en getGameDetail:", error.message);
    throw error;
  }
}
