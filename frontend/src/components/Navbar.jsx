import { Link, NavLink, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import CartridgeIcon from "./CartridgeIcon.jsx";

// NavLink nos dice si el enlace corresponde a la pantalla actual
function getLinkClass({ isActive }) {
  if (isActive) {
    return "nav__link nav__link--active";
  }

  return "nav__link";
}

export default function Navbar() {
  const { user, isLoggedIn, logout } = useAuth();
  const navigate = useNavigate();

  function handleLogout() {
    logout();
    navigate("/");
  }

  return (
    <header className="navbar">
      <div className="navbar__inner">
        <Link to="/" className="brand" aria-label="Videojuegos Favoritos, ir al inicio">
          <CartridgeIcon />
          <span className="brand__text">
            <span>Videojuegos</span>
            <strong>Favoritos</strong>
          </span>
        </Link>

        <nav className="nav" aria-label="Principal">
          <NavLink to="/" end className={getLinkClass}>
            Inicio
          </NavLink>

          {isLoggedIn && (
            <NavLink to="/favorites" className={getLinkClass}>
              Mi estantería
            </NavLink>
          )}

          {!isLoggedIn && (
            <NavLink to="/login" className={getLinkClass}>
              Acceder
            </NavLink>
          )}

          {!isLoggedIn && (
            <Link to="/register" className="btn btn--primary btn--small">
              Crear cuenta
            </Link>
          )}

          {isLoggedIn && (
            <span className="nav__user">
              Jugador: <strong>{user.username}</strong>
            </span>
          )}

          {isLoggedIn && (
            <button type="button" className="btn btn--ghost btn--small" onClick={handleLogout}>
              Salir
            </button>
          )}
        </nav>
      </div>
    </header>
  );
}
