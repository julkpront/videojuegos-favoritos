import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { loginUser } from "../services/auth.service.js";

export default function LoginPage() {
  usePageTitle("Acceder");

  const { isLoggedIn, login } = useAuth();
  const navigate = useNavigate();
  const location = useLocation();
  const [identifier, setIdentifier] = useState("");
  const [password, setPassword] = useState("");
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  // Si venía de una pantalla privada o de un botón de favoritos, volverá allí
  let redirectTo = "/";
  if (location.state && location.state.from) {
    redirectTo = location.state.from.pathname + location.state.from.search;
  }

  // Quien ya tiene sesión no necesita ver esta pantalla
  if (isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    // Comprobación en el navegador, antes de molestar al servidor
    const newErrors = {};

    if (!identifier.trim()) {
      newErrors.identifier = "Escribe tu usuario o tu correo.";
    }
    if (!password) {
      newErrors.password = "Escribe tu contraseña.";
    }

    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      const data = await loginUser({ identifier: identifier.trim(), password });
      login(data.user, data.token);
      navigate(redirectTo, { replace: true });
    } catch (error) {
      setFormError(error.message);
      setSubmitting(false);
    }
  }

  let buttonText = "Entrar";
  if (submitting) {
    buttonText = "Entrando…";
  }

  return (
    <section className="page page--narrow">
      <div className="auth-panel">
        <p className="auth-panel__tag">Jugador 1</p>
        <h1>Acceder</h1>
        <p className="auth-panel__text">Entra para ver y guardar tu estantería de juegos.</p>

        <form onSubmit={handleSubmit} noValidate>
          <FormField
            id="identifier"
            label="Usuario o correo"
            type="text"
            autoComplete="username"
            value={identifier}
            onChange={(event) => setIdentifier(event.target.value)}
            error={errors.identifier}
          />

          <FormField
            id="password"
            label="Contraseña"
            type="password"
            autoComplete="current-password"
            value={password}
            onChange={(event) => setPassword(event.target.value)}
            error={errors.password}
          />

          {formError && (
            <p className="form-error" role="alert">
              {formError}
            </p>
          )}

          <button type="submit" className="btn btn--primary btn--block" disabled={submitting}>
            {buttonText}
          </button>
        </form>

        <p className="auth-panel__switch">
          ¿Todavía no tienes cuenta? <Link to="/register">Crea una gratis</Link>
        </p>
      </div>
    </section>
  );
}
