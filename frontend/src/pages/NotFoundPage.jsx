import { Link } from "react-router-dom";
import StatusMessage from "../components/StatusMessage.jsx";
import { usePageTitle } from "../hooks/usePageTitle.js";

export default function NotFoundPage() {
  usePageTitle("Página no encontrada");

  return (
    <section className="page page--narrow">
      <StatusMessage type="empty" title="Fin de la partida: esta página no existe">
        <p>La dirección que has escrito no corresponde a ninguna pantalla.</p>
        <Link to="/" className="btn btn--primary btn--small">
          Volver al inicio
        </Link>
      </StatusMessage>
    </section>
  );
}
