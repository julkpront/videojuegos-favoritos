// RAWG devuelve los nombres de los géneros en inglés. Esta tabla los traduce
// para que todo lo que ve el usuario esté en español.
// Los nombres propios (PlayStation, Xbox, Nintendo...) se dejan tal cual.
const genreNames = {
  Action: "Acción",
  Indie: "Independientes",
  Adventure: "Aventura",
  RPG: "Rol",
  Strategy: "Estrategia",
  Shooter: "Disparos",
  Casual: "Casuales",
  Simulation: "Simulación",
  Puzzle: "Puzles",
  Arcade: "Recreativas",
  Platformer: "Plataformas",
  "Massively Multiplayer": "Multijugador masivo",
  Racing: "Carreras",
  Sports: "Deportes",
  Fighting: "Lucha",
  Family: "Familiar",
  "Board Games": "Juegos de mesa",
  Educational: "Educativos",
  Card: "Cartas",
};

// Si aparece un género que no está en la tabla, mostramos su nombre original
export function translateGenre(name) {
  if (genreNames[name]) {
    return genreNames[name];
  }

  return name;
}
