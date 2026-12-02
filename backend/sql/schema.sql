-- Esquema de la base de datos de Videojuegos favoritos

-- Personas registradas en la aplicación
CREATE TABLE IF NOT EXISTS users (
  id SERIAL PRIMARY KEY,
  username VARCHAR(20) NOT NULL UNIQUE,
  email VARCHAR(255) NOT NULL UNIQUE,
  password_hash VARCHAR(255) NOT NULL
);

-- Copia mínima de los juegos guardados como favoritos (el id es el de RAWG)
CREATE TABLE IF NOT EXISTS games (
  rawg_id INTEGER PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  image TEXT,
  release_date DATE,
  rating NUMERIC(3, 2)
);

-- Tabla intermedia: qué usuario guardó qué juego
CREATE TABLE IF NOT EXISTS favorites (
  id SERIAL PRIMARY KEY,
  user_id INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  game_id INTEGER NOT NULL REFERENCES games(rawg_id) ON DELETE CASCADE,
  completed BOOLEAN NOT NULL DEFAULT false,
  created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (user_id, game_id)
);
