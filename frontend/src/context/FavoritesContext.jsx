import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import { useAuth } from "../hooks/useAuth.js";
import {
  addFavorite,
  getFavoriteIds,
  removeFavorite,
} from "../services/favorites.service.js";

// Guarda los ids de los juegos favoritos del usuario. Sirve para saber,
// en cualquier pantalla, si un juego ya está en su estantería.
export const FavoritesContext = createContext(null);

export function FavoritesProvider({ children }) {
  const { isLoggedIn } = useAuth();
  const [favoriteIds, setFavoriteIds] = useState([]);

  // Al iniciar sesión cargamos los ids. Al cerrarla, se vacía la lista.
  useEffect(() => {
    let ignore = false;

    async function loadIds() {
      try {
        const data = await getFavoriteIds();

        if (!ignore) {
          setFavoriteIds(data.ids);
        }
      } catch (error) {
        console.error("No se pudieron cargar los favoritos:", error.message);
      }
    }

    if (isLoggedIn) {
      loadIds();
    } else {
      setFavoriteIds([]);
    }

    return () => {
      ignore = true;
    };
  }, [isLoggedIn]);

  const isFavorite = useCallback(
    (rawgId) => {
      return favoriteIds.includes(rawgId);
    },
    [favoriteIds]
  );

  // Añade un juego a la estantería. Si la API dice que ya estaba (409), lo damos por bueno.
  const addToFavorites = useCallback(async (rawgId) => {
    try {
      await addFavorite(rawgId);
      setFavoriteIds((current) => [rawgId, ...current.filter((id) => id !== rawgId)]);
    } catch (error) {
      if (error.status === 409) {
        setFavoriteIds((current) => [rawgId, ...current.filter((id) => id !== rawgId)]);
        return;
      }

      throw error;
    }
  }, []);

  // Quita un juego. Si la API dice que no estaba (404), también lo damos por bueno.
  const removeFromFavorites = useCallback(async (rawgId) => {
    try {
      await removeFavorite(rawgId);
      setFavoriteIds((current) => current.filter((id) => id !== rawgId));
    } catch (error) {
      if (error.status === 404) {
        setFavoriteIds((current) => current.filter((id) => id !== rawgId));
        return;
      }

      throw error;
    }
  }, []);

  const value = useMemo(() => {
    return { favoriteIds, isFavorite, addToFavorites, removeFromFavorites };
  }, [favoriteIds, isFavorite, addToFavorites, removeFromFavorites]);

  return <FavoritesContext.Provider value={value}>{children}</FavoritesContext.Provider>;
}
