import { useEffect, useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import GameCard from "../components/GameCard.jsx";
import Loader from "../components/Loader.jsx";
import Pagination from "../components/Pagination.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { useFavorites } from "../hooks/useFavorites.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { getFavorites, setFavoriteCompleted } from "../services/favorites.service.js";

// Las tres pestañas de la estantería. "value" es lo que viaja en la URL y a la API.
const tabs = [
  { value: "", label: "Todos" },
  { value: "false", label: "Pendientes" },
  { value: "true", label: "Terminados" },
];

export default function FavoritesPage() {
  usePageTitle("Mi estantería");

  const { removeFromFavorites } = useFavorites();
  const [searchParams, setSearchParams] = useSearchParams();
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [actionError, setActionError] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Pestaña y página viven en la URL, como en la pantalla de inicio
  let completed = searchParams.get("completed") || "";
  if (completed !== "true" && completed !== "false") {
    completed = "";
  }

  let page = Number(searchParams.get("page"));
  if (!Number.isInteger(page) || page < 1) {
    page = 1;
  }

  // Pedimos los favoritos cada vez que cambia la pestaña, la página o tras una acción
  useEffect(() => {
    let ignore = false;

    async function loadFavorites() {
      setLoading(true);
      setErrorMessage("");

      try {
        const data = await getFavorites({ page, completed });

        if (!ignore) {
          setResult(data);
        }
      } catch (error) {
        if (!ignore) {
          setResult(null);
          setErrorMessage(error.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadFavorites();

    return () => {
      ignore = true;
    };
  }, [page, completed, reloadKey]);

  function handleTabChange(value) {
    const params = {};

    if (value) {
      params.completed = value;
    }

    setSearchParams(params);
  }

  function handlePageChange(newPage) {
    const params = Object.fromEntries(searchParams);
    params.page = String(newPage);
    setSearchParams(params);
  }

  // Marca el juego como terminado, o lo devuelve a pendiente
  async function handleToggleCompleted(game) {
    setActionError("");

    try {
      await setFavoriteCompleted(game.id, !game.completed);
      setReloadKey((current) => current + 1);
    } catch (error) {
      setActionError(error.message);
    }
  }

  // Quita el juego de la estantería
  async function handleRemove(game) {
    setActionError("");

    try {
      await removeFromFavorites(game.id);
      setReloadKey((current) => current + 1);
    } catch (error) {
      setActionError(error.message);
    }
  }

  // Qué se muestra en la zona de resultados
  let content = null;

  if (!result && loading) {
    content = <Loader text="Cargando tu estantería…" />;
  } else if (errorMessage) {
    content = (
      <StatusMessage type="error" title="No pudimos cargar tu estantería">
        <p>{errorMessage}</p>
        <button
          type="button"
          className="btn btn--primary btn--small"
          onClick={() => setReloadKey(reloadKey + 1)}
        >
          Intentarlo de nuevo
        </button>
      </StatusMessage>
    );
  } else if (result && result.results.length === 0 && page > 1) {
    content = (
      <StatusMessage type="empty" title="Esta página está vacía">
        <button
          type="button"
          className="btn btn--ghost btn--small"
          onClick={() => handlePageChange(1)}
        >
          Volver a la primera página
        </button>
      </StatusMessage>
    );
  } else if (result && result.results.length === 0) {
    let emptyText = "Todavía no has guardado ningún juego.";

    if (completed === "true") {
      emptyText = "Aún no has terminado ningún juego de tu estantería.";
    }
    if (completed === "false") {
      emptyText = "No te queda ningún juego pendiente. ¡Enhorabuena!";
    }

    content = (
      <StatusMessage type="empty" title="Estantería vacía">
        <p>{emptyText}</p>
        <Link to="/" className="btn btn--primary btn--small">
          Buscar juegos
        </Link>
      </StatusMessage>
    );
  } else if (result) {
    let gridClass = "game-grid";

    if (loading) {
      gridClass = "game-grid game-grid--loading";
    }

    content = (
      <>
        <p className="results__count">
          {result.totalResults.toLocaleString("es-ES")} juegos en esta vista
        </p>
        <ul className={gridClass}>
          {result.results.map((game) => {
            let completedLabel = "Marcar como terminado";
            if (game.completed) {
              completedLabel = "Volver a pendiente";
            }

            return (
              <li key={game.id}>
                <GameCard game={game}>
                  <div className="card-actions">
                    <button
                      type="button"
                      className="btn btn--saved btn--small"
                      onClick={() => handleToggleCompleted(game)}
                    >
                      {completedLabel}
                    </button>
                    <button
                      type="button"
                      className="btn btn--ghost btn--small"
                      onClick={() => handleRemove(game)}
                    >
                      Quitar
                    </button>
                  </div>
                </GameCard>
              </li>
            );
          })}
        </ul>
        <Pagination page={result.page} totalPages={result.totalPages} onChange={handlePageChange} />
      </>
    );
  }

  return (
    <section className="page">
      <div className="hero hero--compact">
        <p className="eyebrow">Tu colección</p>
        <h1>Mi estantería</h1>
      </div>

      <div className="tabs" role="group" aria-label="Filtrar por estado">
        {tabs.map((tab) => (
          <button
            key={tab.label}
            type="button"
            className="tabs__button"
            aria-pressed={completed === tab.value}
            onClick={() => handleTabChange(tab.value)}
          >
            {tab.label}
          </button>
        ))}
      </div>

      {actionError && (
        <p className="form-error" role="alert">
          {actionError}
        </p>
      )}

      {content}
    </section>
  );
}
