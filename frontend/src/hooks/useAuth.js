import { useContext } from "react";
import { AuthContext } from "../context/AuthContext.jsx";

// Hook para leer la sesión desde cualquier componente:
// const { user, isLoggedIn, login, logout } = useAuth();
export function useAuth() {
  const context = useContext(AuthContext);

  if (!context) {
    throw new Error("useAuth debe usarse dentro de AuthProvider.");
  }

  return context;
}
