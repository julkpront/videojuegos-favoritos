import jwt from "jsonwebtoken";
import { entorno } from "../configuracion/entorno.js";

// Middleware: solo deja pasar a quien envíe un token válido
export function verificarToken(peticion, respuesta, siguiente) {
  // La cabecera tiene la forma: "Bearer <token>"
  const cabecera = peticion.headers.authorization;

  if (!cabecera || !cabecera.startsWith("Bearer ")) {
    return respuesta.status(401).json({ mensaje: "Necesitas iniciar sesión." });
  }

  // Nos quedamos solo con el token (lo que va después de "Bearer ")
  const token = cabecera.split(" ")[1];

  let datos;
  try {
    // Comprueba la firma y la caducidad; lanza un error si algo falla
    datos = jwt.verify(token, entorno.secretoJwt);
  } catch (error) {
    return respuesta
      .status(401)
      .json({ mensaje: "Sesión no válida o caducada. Vuelve a iniciar sesión." });
  }

  // Guardamos el id para que lo use el controlador
  peticion.usuarioId = datos.id;
  siguiente();
}