import dotenv from "dotenv";

// Lee el archivo .env y mete sus valores en process.env
dotenv.config();

// Variables sin las que la aplicación no puede funcionar
const requiredVariables = [
  "DATABASE_URL",
  "JWT_SECRET",
  "RAWG_API_KEY",
  "FRONTEND_URL",
];

// Si falta alguna, paramos al arrancar con un mensaje claro.
// Es mejor fallar aquí que descubrirlo más tarde con un error raro.
for (const name of requiredVariables) {
  if (!process.env[name]) {
    throw new Error(`Falta la variable de entorno ${name}. Revisa tu archivo .env`);
  }
}

// Objeto con los valores, para usarlo desde el resto del proyecto
export const env = {
  port: process.env.PORT || 3000,
  databaseUrl: process.env.DATABASE_URL,
  jwtSecret: process.env.JWT_SECRET,
  rawgApiKey: process.env.RAWG_API_KEY,
  frontendUrl: process.env.FRONTEND_URL,
};
