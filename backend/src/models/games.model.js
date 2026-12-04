import { pool } from "../config/database.js";

// Comprueba si un juego ya está guardado en nuestra base de datos
export async function gameExists(rawgId) {
  try {
    const result = await pool.query("SELECT 1 FROM games WHERE rawg_id = $1", [
      rawgId,
    ]);

    return result.rowCount > 0;
  } catch (error) {
    // Anotamos en qué función falló y relanzamos el MISMO error
    console.error("Error en gameExists:", error.message);
    throw error;
  }
}

// Guarda un juego. Si ya existía (mismo rawg_id) no hace nada ni da error.
export async function saveGame({ id, name, image, releaseDate, rating }) {
  try {
    await pool.query(
      `INSERT INTO games (rawg_id, title, image, release_date, rating)
       VALUES ($1, $2, $3, $4, $5)
       ON CONFLICT (rawg_id) DO NOTHING`,
      [id, name, image, releaseDate, rating]
    );
  } catch (error) {
    console.error("Error en saveGame:", error.message);
    throw error;
  }
}