import pg from "pg";
import { entorno } from "./entorno.js";

// pg está escrito en CommonJS: lo importamos entero y sacamos Pool
const { Pool } = pg;

// Grupo de conexiones reutilizables con la base de datos.
// El resto del proyecto importará este objeto para hacer consultas SQL.
export const grupoConexiones = new Pool({
  connectionString: entorno.urlBaseDatos,
  // Render exige conexión cifrada cuando nos conectamos desde fuera
  ssl: { rejectUnauthorized: false },
});

// Hace una consulta mínima para saber si la base de datos responde.
// La usaremos en la ruta /api/salud.
export async function comprobarConexion() {
  const resultado = await grupoConexiones.query("SELECT NOW() AS ahora");
  return resultado.rows[0].ahora;
}