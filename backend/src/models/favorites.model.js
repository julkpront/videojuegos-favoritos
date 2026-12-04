import { pool } from "../config/database.js";

// Añade un juego a los favoritos de un usuario.
// Devuelve la fila creada, o undefined si ya era favorito.
export async function addFavorite(userId, gameId) {
  try {
    const result = await pool.query(
      `INSERT INTO favorites (user_id, game_id)
       VALUES ($1, $2)
       ON CONFLICT (user_id, game_id) DO NOTHING
       RETURNING id`,
      [userId, gameId]
    );
    return result.rows[0];
  } catch (error) {
    console.error("Error en addFavorite:", error.message);
    throw error;
  }
}

// Quita un favorito. Devuelve la fila borrada, o undefined si no existía.
export async function removeFavorite(userId, gameId) {
  try {
    const result = await pool.query(
      `DELETE FROM favorites
       WHERE user_id = $1 AND game_id = $2
       RETURNING id`,
      [userId, gameId]
    );
    return result.rows[0];
  } catch (error) {
    console.error("Error en removeFavorite:", error.message);
    throw error;
  }
}

// Marca o desmarca un favorito como completado.
// Devuelve { completed }, o undefined si ese juego no es favorito del usuario.
export async function setCompleted(userId, gameId, completed) {
  try {
    const result = await pool.query(
      `UPDATE favorites
       SET completed = $3
       WHERE user_id = $1 AND game_id = $2
       RETURNING completed`,
      [userId, gameId, completed]
    );
    return result.rows[0];
  } catch (error) {
    console.error("Error en setCompleted:", error.message);
    throw error;
  }
}

// Lista los favoritos de un usuario con los datos del juego.
// completed: true, false o null (null = sin filtrar).
export async function findFavorites(userId, completed, limit, offset) {
  try {
    const result = await pool.query(
      `SELECT g.rawg_id AS id,
              g.title AS name,
              g.image,
              g.release_date::text AS "releaseDate",
              g.rating::float AS rating,
              f.completed
       FROM favorites f
       JOIN games g ON g.rawg_id = f.game_id
       WHERE f.user_id = $1
         AND ($2::boolean IS NULL OR f.completed = $2)
       ORDER BY f.created_at DESC, f.id DESC
       LIMIT $3 OFFSET $4`,
      [userId, completed, limit, offset]
    );
    return result.rows;
  } catch (error) {
    console.error("Error en findFavorites:", error.message);
    throw error;
  }
}

// Cuenta los favoritos de un usuario (mismo filtro que findFavorites)
export async function countFavorites(userId, completed) {
  try {
    const result = await pool.query(
      `SELECT COUNT(*)::int AS total
       FROM favorites
       WHERE user_id = $1
         AND ($2::boolean IS NULL OR completed = $2)`,
      [userId, completed]
    );
    return result.rows[0].total;
  } catch (error) {
    console.error("Error en countFavorites:", error.message);
    throw error;
  }
}

// Devuelve solo los ids de RAWG de los favoritos de un usuario
export async function findFavoriteIds(userId) {
  try {
    const result = await pool.query(
      "SELECT game_id FROM favorites WHERE user_id = $1 ORDER BY created_at DESC, id DESC",
      [userId]
    );
    return result.rows.map((row) => row.game_id);
  } catch (error) {
    console.error("Error en findFavoriteIds:", error.message);
    throw error;
  }
}