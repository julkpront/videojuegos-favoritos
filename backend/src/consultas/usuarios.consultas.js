import { grupoConexiones } from "../configuracion/baseDatos.js";

// Inserta un usuario nuevo y devuelve sus datos (sin la contraseña)
export async function crearUsuario(nombreUsuario, correo, contrasenaHash) {
  const resultado = await grupoConexiones.query(
    `INSERT INTO usuarios (nombre_usuario, correo, contrasena_hash)
     VALUES ($1, $2, $3)
     RETURNING id, nombre_usuario, correo`,
    [nombreUsuario, correo, contrasenaHash]
  );
  return resultado.rows[0];
}

// Busca usuarios que ya tengan ese nombre de usuario o ese correo.
// Sirve para avisar de duplicados antes de registrar.
export async function buscarParaRegistro(nombreUsuario, correo) {
  const resultado = await grupoConexiones.query(
    `SELECT nombre_usuario, correo
     FROM usuarios
     WHERE nombre_usuario = $1 OR correo = $2`,
    [nombreUsuario, correo]
  );
  return resultado.rows;
}

// Busca un usuario por nombre de usuario O por correo.
// Devuelve también la contraseña cifrada para poder compararla.
export async function buscarParaAcceso(identificador) {
  const resultado = await grupoConexiones.query(
    `SELECT id, nombre_usuario, correo, contrasena_hash
     FROM usuarios
     WHERE nombre_usuario = $1 OR correo = LOWER($1)`,
    [identificador]
  );
  return resultado.rows[0];
}

// Busca un usuario por su id (sin la contraseña)
export async function buscarPorId(id) {
  const resultado = await grupoConexiones.query(
    `SELECT id, nombre_usuario, correo
     FROM usuarios
     WHERE id = $1`,
    [id]
  );
  return resultado.rows[0];
}