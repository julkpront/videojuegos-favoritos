// Dirección base de nuestra API. Se configura en el archivo .env (VITE_API_URL).
// Si no existe, usamos el servidor local del backend.
const configuredUrl = import.meta.env.VITE_API_URL || "http://localhost:3000";

// Quitamos la barra final por si la hay, para no duplicarla al montar las rutas
export const apiUrl = configuredUrl.replace(/\/+$/, "");
