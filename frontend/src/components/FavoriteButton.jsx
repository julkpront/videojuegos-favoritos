import { useState } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { useAuth } from "../hooks/useAuth.js";
import { useFavorites } from "../hooks/useFavorites.js";

// Botón para añadir un juego a la estantería o quitarlo.
// Si el usuario no ha iniciado sesión, lo lleva a la pantalla de acceso.
export default function FavoriteButton({ game }) {
  const { isLoggedIn } = useAuth();
  const { isFavorite, addToFavorites, removeFromFavorites } = useFavorites();
  const navigate = useNavigate();
  const location = useLocation();
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState("");

  const saved = isLoggedIn && isFavorite(game.id);

  async function handleClick() {
    if (!isLoggedIn) {
      // Guardamos desde dónde venía para volver aquí después de acceder
      navigate("/login", { state: { from: location } });
      return;
    }

    setBusy(true);
    setMessage("");

    try {
      if (saved) {
        await removeFromFavorites(game.id);
      } else {
        await addToFavorites(game.id);
      }
    } catch (error) {
      setMessage(error.message);
    } finally {
      setBusy(false);
    }
  }

  let label = "＋ A mi estantería";
  let className = "btn btn--primary btn--small";

  if (saved) {
    label = "✓ En mi estantería";
    className = "btn btn--saved btn--small";
  }

  if (busy) {
    label = "Un momento…";
  }

  return (
    <div className="favorite-button">
      <button
        type="button"
        className={className}
        onClick={handleClick}
        disabled={busy}
        aria-pressed={saved}
      >
        {label}
      </button>
      {message && (
        <p className="favorite-button__error" role="alert">
          {message}
        </p>
      )}
    </div>
  );
}
