import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// Configuración de Vite: usamos el plugin de React y el puerto 5173,
// que es el que tiene permitido el CORS de nuestra API en local.
export default defineConfig({
  plugins: [react()],
  server: {
    port: 5173,
  },
});
