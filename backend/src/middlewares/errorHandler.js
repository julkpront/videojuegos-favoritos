// Se ejecuta cuando ninguna ruta coincide con la dirección pedida
export function notFound(req, res) {
  res.status(404).json({ message: "Ruta no encontrada." });
}

// Manejador de errores: Express lo reconoce porque tiene 4 parámetros.
// Debe ir siempre el último.
export function errorHandler(error, req, res, next) {
  // El cuerpo de la petición no era un JSON válido
  if (error.type === "entity.parse.failed") {
    return res.status(400).json({ message: "El cuerpo de la petición no es un JSON válido." });
  }

  // Código 23505 de PostgreSQL: se violó una restricción UNIQUE
  // (por ejemplo, dos registros a la vez con el mismo correo)
  if (error.code === "23505") {
    return res.status(409).json({ message: "Ese dato ya existe." });
  }

  // Cualquier otro error: lo anotamos en la consola, pero al cliente no le damos detalles
  console.error("Error no controlado:", error);
  res.status(500).json({ message: "Error interno del servidor." });
}
