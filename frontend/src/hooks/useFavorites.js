import { useContext } from "react";
import { FavoritesContext } from "../context/FavoritesContext.jsx";

// Hook para consultar y cambiar los favoritos desde cualquier componente:
// const { isFavorite, addToFavorites, removeFromFavorites } = useFavorites();
export function useFavorites() {
  const context = useContext(FavoritesContext);

  if (!context) {
    throw new Error("useFavorites debe usarse dentro de FavoritesProvider.");
  }

  return context;
}
