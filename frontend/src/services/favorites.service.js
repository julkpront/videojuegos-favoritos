import { request } from "./apiClient.js";

// GET /api/favorites?page=&completed=
// -> { page, totalPages, totalResults, results: [...] }
// "completed" puede ser "true", "false" o vacío (todos)
export async function getFavorites({ page, completed }) {
  try {
    return await request("/api/favorites", {
      params: { page, completed },
    });
  } catch (error) {
    console.error("Error en getFavorites:", error.message);
    throw error;
  }
}

// GET /api/favorites/ids  ->  { ids: [3498, 4200, ...] }
export async function getFavoriteIds() {
  try {
    return await request("/api/favorites/ids");
  } catch (error) {
    console.error("Error en getFavoriteIds:", error.message);
    throw error;
  }
}

// POST /api/favorites  (cuerpo: { rawgId })
export async function addFavorite(rawgId) {
  try {
    return await request("/api/favorites", {
      method: "POST",
      body: { rawgId },
    });
  } catch (error) {
    console.error("Error en addFavorite:", error.message);
    throw error;
  }
}

// PUT /api/favorites/:rawgId  (cuerpo: { completed: true | false })
export async function setFavoriteCompleted(rawgId, completed) {
  try {
    return await request(`/api/favorites/${rawgId}`, {
      method: "PUT",
      body: { completed },
    });
  } catch (error) {
    console.error("Error en setFavoriteCompleted:", error.message);
    throw error;
  }
}

// DELETE /api/favorites/:rawgId
export async function removeFavorite(rawgId) {
  try {
    return await request(`/api/favorites/${rawgId}`, {
      method: "DELETE",
    });
  } catch (error) {
    console.error("Error en removeFavorite:", error.message);
    throw error;
  }
}
