import { pool } from "../config/database.js";

// Inserta un usuario nuevo y devuelve sus datos (sin la contraseña)
export async function createUser(username, email, passwordHash) {
  try {
    const result = await pool.query(
      `INSERT INTO users (username, email, password_hash)
       VALUES ($1, $2, $3)
       RETURNING id, username, email`,
      [username, email, passwordHash]
    );
    return result.rows[0];
  } catch (error) {
    // Anotamos en qué función falló y relanzamos el MISMO error
    console.error("Error en createUser:", error.message);
    throw error;
  }
}

// Busca usuarios que ya tengan ese nombre de usuario o ese correo.
// Sirve para avisar de duplicados antes de registrar.
export async function findByUsernameOrEmail(username, email) {
  try {
    const result = await pool.query(
      `SELECT username, email
       FROM users
       WHERE username = $1 OR email = $2`,
      [username, email]
    );
    return result.rows;
  } catch (error) {
    console.error("Error en findByUsernameOrEmail:", error.message);
    throw error;
  }
}

// Busca un usuario por nombre de usuario O por correo.
// Devuelve también la contraseña cifrada para poder compararla.
export async function findForLogin(identifier) {
  try {
    const result = await pool.query(
      `SELECT id, username, email, password_hash
       FROM users
       WHERE username = $1 OR email = LOWER($1)`,
      [identifier]
    );
    return result.rows[0];
  } catch (error) {
    console.error("Error en findForLogin:", error.message);
    throw error;
  }
}

// Busca un usuario por su id (sin la contraseña)
export async function findById(id) {
  try {
    const result = await pool.query(
      `SELECT id, username, email
       FROM users
       WHERE id = $1`,
      [id]
    );
    return result.rows[0];
  } catch (error) {
    console.error("Error en findById:", error.message);
    throw error;
  }
}