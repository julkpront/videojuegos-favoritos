import pg from "pg";
import { env } from "./env.js";

// pg está escrito en CommonJS: lo importamos entero y sacamos Pool
const { Pool } = pg;

// Grupo de conexiones reutilizables con la base de datos.
// El resto del proyecto importará este objeto para hacer consultas SQL.
export const pool = new Pool({
  connectionString: env.databaseUrl,
  // Render exige conexión cifrada cuando nos conectamos desde fuera
  ssl: { rejectUnauthorized: false },
});

// Hace una consulta mínima para saber si la base de datos responde.
// La usaremos en la ruta /api/health.
export async function checkConnection() {
  const result = await pool.query("SELECT NOW() AS now");
  return result.rows[0].now;
}
