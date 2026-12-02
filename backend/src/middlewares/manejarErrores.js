// Se ejecuta cuando ninguna ruta coincide con la dirección pedida
export function rutaNoEncontrada(peticion, respuesta) {
  respuesta.status(404).json({ mensaje: "Ruta no encontrada." });
}

// Manejador de errores: Express lo reconoce porque tiene 4 parámetros.
// Debe ir siempre el último.
export function manejarErrores(error, peticion, respuesta, siguiente) {
  // El cuerpo de la petición no era un JSON válido
  if (error.type === "entity.parse.failed") {
    return respuesta.status(400).json({ mensaje: "El cuerpo de la petición no es un JSON válido." });
  }

  // Código 23505 de PostgreSQL: se violó una restricción UNIQUE
  // (por ejemplo, dos registros a la vez con el mismo correo)
  if (error.code === "23505") {
    return respuesta.status(409).json({ mensaje: "Ese dato ya existe." });
  }

  // Cualquier otro error: lo anotamos en la consola, pero al cliente no le damos detalles
  console.error("Error no controlado:", error);
  respuesta.status(500).json({ mensaje: "Error interno del servidor." });
}