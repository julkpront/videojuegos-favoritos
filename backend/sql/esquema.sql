-- Esquema de la base de datos de Videojuegos favoritos

-- Personas registradas en la aplicación
CREATE TABLE IF NOT EXISTS usuarios (
  id SERIAL PRIMARY KEY,
  nombre_usuario VARCHAR(20) NOT NULL UNIQUE,
  correo VARCHAR(255) NOT NULL UNIQUE,
  contrasena_hash VARCHAR(255) NOT NULL
);

-- Copia mínima de los juegos guardados como favoritos (el id es el de RAWG)
CREATE TABLE IF NOT EXISTS juegos (
  id_rawg INTEGER PRIMARY KEY,
  titulo VARCHAR(255) NOT NULL,
  imagen TEXT,
  fecha_lanzamiento DATE,
  puntuacion NUMERIC(3, 2)
);

-- Tabla intermedia: qué usuario guardó qué juego
CREATE TABLE IF NOT EXISTS favoritos (
  id SERIAL PRIMARY KEY,
  usuario_id INTEGER NOT NULL REFERENCES usuarios(id) ON DELETE CASCADE,
  juego_id INTEGER NOT NULL REFERENCES juegos(id_rawg) ON DELETE CASCADE,
  completado BOOLEAN NOT NULL DEFAULT false,
  creado_en TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  UNIQUE (usuario_id, juego_id)
);