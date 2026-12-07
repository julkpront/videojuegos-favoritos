import { useEffect, useState } from "react";
import { Link, useParams } from "react-router-dom";
import FavoriteButton from "../components/FavoriteButton.jsx";
import GameImage from "../components/GameImage.jsx";
import Loader from "../components/Loader.jsx";
import StatusMessage from "../components/StatusMessage.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { getGameDetail } from "../services/games.service.js";
import { formatDate, formatRating } from "../utils/format.js";
import { translateGenre } from "../utils/translations.js";

export default function GameDetailPage() {
  const { rawgId } = useParams();
  const [game, setGame] = useState(null);
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState("");

  let title = "Juego";
  if (game) {
    title = game.name;
  }
  usePageTitle(title);

  // Pedimos el detalle cada vez que cambia el juego de la URL
  useEffect(() => {
    let ignore = false;

    async function loadGame() {
      setLoading(true);
      setErrorMessage("");
      setGame(null);

      try {
        const data = await getGameDetail(rawgId);

        if (!ignore) {
          setGame(data);
        }
      } catch (error) {
        if (!ignore) {
          setErrorMessage(error.message);
        }
      } finally {
        if (!ignore) {
          setLoading(false);
        }
      }
    }

    loadGame();

    return () => {
      ignore = true;
    };
  }, [rawgId]);

  if (loading) {
    return (
      <section className="page">
        <Loader text="Cargando la ficha del juego…" />
      </section>
    );
  }

  if (errorMessage) {
    return (
      <section className="page">
        <StatusMessage type="error" title="No pudimos cargar el juego">
          <p>{errorMessage}</p>
          <Link to="/" className="btn btn--ghost btn--small">
            Volver al inicio
          </Link>
        </StatusMessage>
      </section>
    );
  }

  const metacritic = game.metacritic || "—";

  return (
    <section className="page">
      <Link to="/" className="back-link">
        ← Volver al catálogo
      </Link>

      <article className="detail">
        <div className="detail__cover">
          <div className="cover-frame">
            <GameImage
              key={game.id}
              url={game.image}
              alt={`Portada de ${game.name}`}
            />
          </div>
        </div>

        <div className="detail__info">
          <p className="eyebrow">Ficha del juego</p>
          <h1>{game.name}</h1>

          <dl className="spec">
            <div>
              <dt>Lanzamiento</dt>
              <dd>{formatDate(game.releaseDate)}</dd>
            </div>
            <div>
              <dt>Nota de los jugadores</dt>
              <dd>{formatRating(game.rating)} / 5</dd>
            </div>
            <div>
              <dt>Metacritic</dt>
              <dd>{metacritic}</dd>
            </div>
          </dl>

          <FavoriteButton game={game} />

          {game.genres.length > 0 && (
            <div className="detail__group">
              <h2>Géneros</h2>
              <ul className="chips">
                {game.genres.map((genre) => (
                  <li key={genre}>{translateGenre(genre)}</li>
                ))}
              </ul>
            </div>
          )}

          {game.platforms.length > 0 && (
            <div className="detail__group">
              <h2>Plataformas</h2>
              <ul className="chips chips--platforms">
                {game.platforms.map((platform) => (
                  <li key={platform}>{platform}</li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="detail__description">
          <h2>Sobre este juego</h2>
          {game.description && (
            <>
              <p className="description__note">
                Descripción original proporcionada por RAWG, disponible solo en inglés.
              </p>
              <p className="description__text">{game.description}</p>
            </>
          )}
          {!game.description && <p>Este juego todavía no tiene descripción.</p>}

          {game.website && (
            <p>
              <a href={game.website} target="_blank" rel="noopener noreferrer" className="external-link">
                Visitar la web oficial ↗
              </a>
            </p>
          )}
        </div>
      </article>
    </section>
  );
}
