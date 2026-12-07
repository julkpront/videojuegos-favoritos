import { Navigate, Outlet, useLocation } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";

// Protege las pantallas privadas: si no hay sesión, envía a la pantalla de acceso.
// Si hay sesión, deja pasar y muestra la pantalla que corresponda (Outlet).
export default function ProtectedRoute() {
  const { isLoggedIn } = useAuth();
  const location = useLocation();

  if (!isLoggedIn) {
    return <Navigate to="/login" replace state={{ from: location }} />;
  }

  return <Outlet />;
}
