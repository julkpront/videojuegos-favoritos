// Se ejecuta cuando ninguna ruta coincide con la dirección pedida
export function notFound(req, res) {
  res.status(404).json({ message: "Ruta no encontrada." });
}

// Manejador de errores: Express lo reconoce porque tiene 4 parámetros.
// Debe ir siempre el último.
export function errorHandler(error, req, res, next) {
  // Fallo al consultar RAWG: el servicio guarda su código en rawgStatus
  if (error.rawgStatus) {
    if (error.rawgStatus === 404) {
      return res
        .status(404)
        .json({ message: "No se encontró lo que buscas en RAWG." });
    }

    // Lo escribimos en la terminal para poder revisar la causa
    console.error(error.message);
    return res
      .status(502)
      .json({
        message: "No se pudo consultar RAWG. Inténtalo de nuevo más tarde.",
      });
  }
  // El cuerpo de la petición no era un JSON válido
  if (error.type === "entity.parse.failed") {
    return res
      .status(400)
      .json({ message: "El cuerpo de la petición no es un JSON válido." });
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
