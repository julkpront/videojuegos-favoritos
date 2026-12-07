import { createContext, useCallback, useEffect, useMemo, useState } from "react";
import {
  getStoredToken,
  removeToken,
  saveToken,
  setUnauthorizedHandler,
} from "../services/apiClient.js";

// El contexto es un "almacén" al que puede acceder cualquier componente
// sin pasar los datos de uno a otro. Aquí guardamos quién ha iniciado sesión.
export const AuthContext = createContext(null);

// Clave con la que guardamos los datos del usuario en el navegador
const userKey = "videojuegos_user";

// Recupera al usuario guardado, para no perder la sesión al recargar la página
function readStoredUser() {
  try {
    const text = localStorage.getItem(userKey);

    if (!text) {
      return null;
    }

    return JSON.parse(text);
  } catch (error) {
    return null;
  }
}

export function AuthProvider({ children }) {
  const [user, setUser] = useState(readStoredUser);
  const [token, setToken] = useState(getStoredToken);

  // Guarda la sesión: la usan las pantallas de acceso y de registro
  const login = useCallback((newUser, newToken) => {
    saveToken(newToken);
    localStorage.setItem(userKey, JSON.stringify(newUser));
    setUser(newUser);
    setToken(newToken);
  }, []);

  // Borra la sesión
  const logout = useCallback(() => {
    removeToken();
    localStorage.removeItem(userKey);
    setUser(null);
    setToken(null);
  }, []);

  // Si el servidor rechaza el token (por ejemplo, ha caducado), cerramos la sesión
  useEffect(() => {
    setUnauthorizedHandler(logout);

    return () => {
      setUnauthorizedHandler(null);
    };
  }, [logout]);

  const value = useMemo(() => {
    return {
      user,
      token,
      isLoggedIn: Boolean(user && token),
      login,
      logout,
    };
  }, [user, token, login, logout]);

  return <AuthContext.Provider value={value}>{children}</AuthContext.Provider>;
}
