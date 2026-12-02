import jwt from "jsonwebtoken";
import { env } from "../config/env.js";

// Middleware: solo deja pasar a quien envíe un token válido
export function verifyToken(req, res, next) {
  // La cabecera tiene la forma: "Bearer <token>"
  const header = req.headers.authorization;

  if (!header || !header.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Necesitas iniciar sesión." });
  }

  // Nos quedamos solo con el token (lo que va después de "Bearer ")
  const token = header.split(" ")[1];

  let payload;
  try {
    // Comprueba la firma y la caducidad; lanza un error si algo falla
    payload = jwt.verify(token, env.jwtSecret);
  } catch (error) {
    return res
      .status(401)
      .json({ message: "Sesión no válida o caducada. Vuelve a iniciar sesión." });
  }

  // Guardamos el id para que lo use el controlador
  req.userId = payload.id;
  next();
}
