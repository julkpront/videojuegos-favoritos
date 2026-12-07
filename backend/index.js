import app from "./app.js";
import { env } from "./src/config/env.js";

// Arrancamos el servidor
app.listen(env.port, () => {
  console.log(`Servidor escuchando en http://localhost:${env.port}`);
});
