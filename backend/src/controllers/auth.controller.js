import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { env } from "../config/env.js";
import {
  createUser,
  findByUsernameOrEmail,
  findForLogin,
  findById,
} from "../queries/users.queries.js";

const saltRounds = 10;

// Crea un token firmado que lleva dentro el id del usuario y caduca a los 7 días
function createToken(userId) {
  return jwt.sign({ id: userId }, env.jwtSecret, { expiresIn: "7d" });
}

// POST /api/auth/register
export async function register(req, res, next) {
  try {
    const { username, password } = req.body;
    // Guardamos siempre el correo en minúsculas
    const email = req.body.email.toLowerCase();

    // ¿Ya existe alguien con ese nombre de usuario o ese correo?
    const existingUsers = await findByUsernameOrEmail(username, email);
    const errors = [];

    for (const existingUser of existingUsers) {
      if (existingUser.username === username) {
        errors.push({ field: "username", message: "Ese nombre de usuario ya está en uso." });
      }
      if (existingUser.email === email) {
        errors.push({ field: "email", message: "Ese correo ya está registrado." });
      }
    }

    // 409 = conflicto: el dato ya existe
    if (errors.length > 0) {
      return res.status(409).json({ errors });
    }

    // Ciframos la contraseña: en la base de datos nunca se guarda tal cual
    const passwordHash = await bcrypt.hash(password, saltRounds);
    const user = await createUser(username, email, passwordHash);
    const token = createToken(user.id);

    // 201 = creado
    res.status(201).json({ user, token });
  } catch (error) {
    next(error);
  }
}

// POST /api/auth/login
export async function login(req, res, next) {
  try {
    const { identifier, password } = req.body;
    const invalidMessage = "Usuario o contraseña incorrectos.";

    const user = await findForLogin(identifier);
    if (!user) {
      return res.status(401).json({ message: invalidMessage });
    }

    // Comparamos la contraseña escrita con la huella guardada
    const passwordIsCorrect = await bcrypt.compare(password, user.password_hash);
    if (!passwordIsCorrect) {
      return res.status(401).json({ message: invalidMessage });
    }

    const token = createToken(user.id);

    // Devolvemos los datos del usuario SIN la contraseña
    res.json({
      user: {
        id: user.id,
        username: user.username,
        email: user.email,
      },
      token,
    });
  } catch (error) {
    next(error);
  }
}

// GET /api/auth/me (necesita token)
// verifyToken deja el id del usuario en req.userId
export async function me(req, res, next) {
  try {
    const user = await findById(req.userId);
    if (!user) {
      return res.status(404).json({ message: "Usuario no encontrado." });
    }
    res.json({ user });
  } catch (error) {
    next(error);
  }
}
