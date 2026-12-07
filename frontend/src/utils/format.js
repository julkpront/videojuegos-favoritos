// Funciones pequeñas para mostrar los datos de los juegos de forma legible

// "2013-09-17" -> "17 de septiembre de 2013"
export function formatDate(value) {
  if (!value) {
    return "Sin fecha";
  }

  // timeZone UTC evita que la fecha se desplace un día según la zona horaria
  return new Date(value).toLocaleDateString("es-ES", {
    day: "numeric",
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

// "2013-09-17" -> "2013"
export function formatYear(value) {
  if (!value) {
    return "S/F";
  }

  return String(value).slice(0, 4);
}

// 4.4725 -> "4.5". Si el juego no tiene valoración mostramos un guion.
export function formatRating(value) {
  const number = Number(value);

  if (!number) {
    return "—";
  }

  return number.toFixed(1);
}
