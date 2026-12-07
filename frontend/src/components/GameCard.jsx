import { Link } from "react-router-dom";
import { formatRating, formatYear } from "../utils/format.js";
import GameImage from "./GameImage.jsx";

// Tarjeta de un juego, con forma de cartucho.
// Lo que se pase como "children" (botones) aparece en la parte de abajo.
export default function GameCard({ game, children }) {
  return (
    <article className="game-card">
      <div className="cartridge">
        <Link to={`/game/${game.id}`} className="cartridge__link">
          <div className="cartridge__label">
            <div className="cartridge__art">
              <GameImage key={game.id} url={game.image} />
              {game.completed && <span className="stamp">Terminado</span>}
            </div>
            <h3 className="cartridge__title">{game.name}</h3>
          </div>
        </Link>

        <div className="cartridge__meta">
          <span className="cartridge__year">{formatYear(game.releaseDate)}</span>
          <span className="score">
            <small>NOTA</small> {formatRating(game.rating)}
          </span>
        </div>

        {children && <div className="cartridge__actions">{children}</div>}

        <div className="cartridge__pins" aria-hidden="true" />
      </div>
    </article>
  );
}
