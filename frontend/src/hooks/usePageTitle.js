import { useEffect } from "react";

// Cambia el título de la pestaña del navegador en cada pantalla
export function usePageTitle(title) {
  useEffect(() => {
    document.title = `${title} · Videojuegos Favoritos`;
  }, [title]);
}
