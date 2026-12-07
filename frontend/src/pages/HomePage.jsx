import { useEffect, useState } from "react";
import { useSearchParams } from "react-router-dom";
import FavoriteButton from "../components/FavoriteButton.jsx";
import GameCard from "../components/GameCard.jsx";
import Loader from "../components/Loader.jsx";
import Pagination from "../components/Pagination.jsx";
import SearchFilters from "../components/SearchFilters.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { getFilters, searchGames } from "../services/games.service.js";

export default function HomePage() {
  usePageTitle("Inicio");

  const [searchParams, setSearchParams] = useSearchParams();
  const [genres, setGenres] = useState([]);
  const [platforms, setPlatforms] = useState([]);
  const [result, setResult] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");
  const [reloadKey, setReloadKey] = useState(0);

  // Los filtros viven en la URL (?search=zelda&page=2). Así funcionan
  // el botón "atrás" del navegador y los enlaces que se comparten.
  const search = searchParams.get("search") || "";
  const genre = searchParams.get("genre") || "";
  const platform = searchParams.get("platform") || "";
  const ordering = searchParams.get("ordering") || "";

  let page = Number(searchParams.get("page"));
  if (!Number.isInteger(page) || page < 1) {
    page = 1;
  }

  // Los desplegables de género y plataforma se cargan una sola vez
  useEffect(() => {
    let ignore = false;

    async function loadFilters() {
      try {
        const data = await getFilters();

        if (!ignore) {
          setGenres(data.genres);
          setPlatforms(data.platforms);
        }
      } catch (error) {
        // Si fallan, la búsqueda por texto sigue funcionando
        console.error("No se pudieron cargar los filtros:", error.message);
      }
    }

    loadFilters();

    return () => {
      ignore = true;
    };
  }, []);

  // Los juegos se vuelven a pedir cada vez que cambia un filtro o la página
  useEffect(() => {
    let ignore = false;

    async function loadGames() {
      setLoading(true);
      setErrorMessage("");

      try {
        const data = await searchGames({ search, genre, platform, ordering, page });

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

    loadGames();

    // Si cambian los filtros antes de que llegue la respuesta, se descarta la anterior
    return () => {
      ignore = true;
    };
  }, [search, genre, platform, ordering, page, reloadKey]);

  function handleSearch(values) {
    const params = {};

    if (values.search) {
      params.search = values.search;
    }
    if (values.genre) {
      params.genre = values.genre;
    }
    if (values.platform) {
      params.platform = values.platform;
    }
    if (values.ordering) {
      params.ordering = values.ordering;
    }

    setSearchParams(params);
  }

  function handleClear() {
    setSearchParams({});
  }

  function handlePageChange(newPage) {
    const params = Object.fromEntries(searchParams);
    params.page = String(newPage);
    setSearchParams(params);
  }

  const hasFilters = Boolean(search || genre || platform || ordering);
  let heading = "Catálogo de juegos";

  if (hasFilters) {
    heading = "Resultados de la búsqueda";
  }

  // Qué se muestra en la zona de resultados
  let content = null;

  if (!result && loading) {
    content = <Loader text="Buscando juegos…" />;
  } else if (errorMessage) {
    content = (
      <StatusMessage type="error" title="No pudimos cargar los juegos">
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
  } else if (result && result.results.length === 0) {
    content = (
      <StatusMessage type="empty" title="No hay juegos en esta estantería">
        <p>Prueba con otro nombre o quita algún filtro.</p>
        {page > 1 && (
          <button
            type="button"
            className="btn btn--ghost btn--small"
            onClick={() => handlePageChange(1)}
          >
            Volver a la primera página
          </button>
        )}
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
          {result.totalResults.toLocaleString("es-ES")} juegos encontrados
        </p>
        <ul className={gridClass}>
          {result.results.map((game) => (
            <li key={game.id}>
              <GameCard game={game}>
                <FavoriteButton game={game} />
              </GameCard>
            </li>
          ))}
        </ul>
        <Pagination page={result.page} totalPages={result.totalPages} onChange={handlePageChange} />
      </>
    );
  }

  return (
    <section className="page">
      <div className="hero">
        <p className="eyebrow">Tu colección, tus reglas</p>
        <h1>Tu estantería de videojuegos</h1>
        <p className="hero__text">
          Busca entre miles de juegos, guarda los que te gustan y marca los que ya has terminado.
        </p>
      </div>

      <SearchFilters
        values={{ search, genre, platform, ordering }}
        genres={genres}
        platforms={platforms}
        onSearch={handleSearch}
        onClear={handleClear}
      />

      <h2 className="section-title">{heading}</h2>
      {content}
    </section>
  );
}
