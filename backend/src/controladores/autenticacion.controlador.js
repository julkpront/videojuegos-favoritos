import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { entorno } from "../configuracion/entorno.js";
import {
  crearUsuario,
  buscarParaRegistro,
  buscarParaAcceso,
  buscarPorId,
} from "../consultas/usuarios.consultas.js";

const rondasCifrado = 10;

// Crea un token firmado que lleva dentro el id del usuario y caduca a los 7 días
function crearToken(idUsuario) {
  return jwt.sign({ id: idUsuario }, entorno.secretoJwt, { expiresIn: "7d" });
}

// POST /api/autenticacion/registro
export async function registrar(peticion, respuesta, siguiente) {
  try {
    const { nombreUsuario, contrasena } = peticion.body;
    // Guardamos siempre el correo en minúsculas
    const correo = peticion.body.correo.toLowerCase();

    // ¿Ya existe alguien con ese nombre de usuario o ese correo?
    const existentes = await buscarParaRegistro(nombreUsuario, correo);
    const errores = [];

    for (const existente of existentes) {
      if (existente.nombre_usuario === nombreUsuario) {
        errores.push({ campo: "nombreUsuario", mensaje: "Ese nombre de usuario ya está en uso." });
      }
      if (existente.correo === correo) {
        errores.push({ campo: "correo", mensaje: "Ese correo ya está registrado." });
      }
    }

    // 409 = conflicto: el dato ya existe
    if (errores.length > 0) {
      return respuesta.status(409).json({ errores });
    }

    // Ciframos la contraseña: en la base de datos nunca se guarda tal cual
    const contrasenaHash = await bcrypt.hash(contrasena, rondasCifrado);
    const usuario = await crearUsuario(nombreUsuario, correo, contrasenaHash);
    const token = crearToken(usuario.id);

    // 201 = creado
    respuesta.status(201).json({ usuario, token });
  } catch (error) {
    siguiente(error);
  }
}

// POST /api/autenticacion/acceso
export async function acceder(peticion, respuesta, siguiente) {
  try {
    const { identificador, contrasena } = peticion.body;
    const mensajeIncorrecto = "Usuario o contraseña incorrectos.";

    const usuario = await buscarParaAcceso(identificador);
    if (!usuario) {
      return respuesta.status(401).json({ mensaje: mensajeIncorrecto });
    }

    // Comparamos la contraseña escrita con la huella guardada
    const contrasenaCorrecta = await bcrypt.compare(contrasena, usuario.contrasena_hash);
    if (!contrasenaCorrecta) {
      return respuesta.status(401).json({ mensaje: mensajeIncorrecto });
    }

    const token = crearToken(usuario.id);

    // Devolvemos los datos del usuario SIN la contraseña
    respuesta.json({
      usuario: {
        id: usuario.id,
        nombre_usuario: usuario.nombre_usuario,
        correo: usuario.correo,
      },
      token,
    });
  } catch (error) {
    siguiente(error);
  }
}

// GET /api/autenticacion/yo (necesita token)
// verificarToken (4.6) deja el id del usuario en peticion.usuarioId
export async function yo(peticion, respuesta, siguiente) {
  try {
    const usuario = await buscarPorId(peticion.usuarioId);
    if (!usuario) {
      return respuesta.status(404).json({ mensaje: "Usuario no encontrado." });
    }
    respuesta.json({ usuario });
  } catch (error) {
    siguiente(error);
  }
}