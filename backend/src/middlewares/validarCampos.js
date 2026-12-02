import { validationResult } from "express-validator";

// Middleware: si alguna regla anterior falló, responde 400 con los errores
export function validarCampos(peticion, respuesta, siguiente) {
  const resultado = validationResult(peticion);

  if (!resultado.isEmpty()) {
    const errores = resultado.array().map((error) => {
      return { campo: error.path, mensaje: error.msg };
    });
    return respuesta.status(400).json({ errores });
  }

  // Todo correcto: pasamos al siguiente eslabón (el controlador)
  siguiente();
}