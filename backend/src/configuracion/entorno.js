import dotenv from "dotenv";

// Lee el archivo .env y mete sus valores en process.env
dotenv.config();

// Variables sin las que la aplicación no puede funcionar
const variablesObligatorias = [
  "URL_BASE_DATOS",
  "SECRETO_JWT",
  "CLAVE_RAWG",
  "URL_FRONTEND",
];

// Si falta alguna, paramos al arrancar con un mensaje claro.
// Es mejor fallar aquí que descubrirlo más tarde con un error raro.
for (const nombre of variablesObligatorias) {
  if (!process.env[nombre]) {
    throw new Error(`Falta la variable de entorno ${nombre}. Revisa tu archivo .env`);
  }
}

// Objeto con los valores, para usarlo desde el resto del proyecto
export const entorno = {
  puerto: process.env.PUERTO || 3000,
  urlBaseDatos: process.env.URL_BASE_DATOS,
  secretoJwt: process.env.SECRETO_JWT,
  claveRawg: process.env.CLAVE_RAWG,
  urlFrontend: process.env.URL_FRONTEND,
};