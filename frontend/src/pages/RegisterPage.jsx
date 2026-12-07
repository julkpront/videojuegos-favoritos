import { useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import FormField from "../components/FormField.jsx";
import { useAuth } from "../hooks/useAuth.js";
import { usePageTitle } from "../hooks/usePageTitle.js";
import { registerUser } from "../services/auth.service.js";
import { emailPattern, passwordPattern, usernamePattern } from "../utils/regex.js";

// Comprueba los datos del formulario y devuelve un objeto { campo: mensaje }
function validate(values) {
  const errors = {};

  if (!usernamePattern.test(values.username.trim())) {
    errors.username = "Entre 3 y 20 caracteres: letras, números o guion bajo.";
  }
  if (!emailPattern.test(values.email.trim())) {
    errors.email = "Escribe un correo electrónico válido.";
  }
  if (!passwordPattern.test(values.password)) {
    errors.password = "Mínimo 8 caracteres, con al menos una letra y un número.";
  }
  if (values.password !== values.confirmPassword) {
    errors.confirmPassword = "Las contraseñas no coinciden.";
  }

  return errors;
}

export default function RegisterPage() {
  usePageTitle("Crear cuenta");

  const { isLoggedIn, login } = useAuth();
  const navigate = useNavigate();
  const [values, setValues] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);

  if (isLoggedIn) {
    return <Navigate to="/" replace />;
  }

  // Un único manejador para todos los campos: el "name" coincide con la clave del estado
  function handleChange(event) {
    setValues({ ...values, [event.target.name]: event.target.value });
  }

  async function handleSubmit(event) {
    event.preventDefault();
    setFormError("");

    const newErrors = validate(values);
    setErrors(newErrors);

    if (Object.keys(newErrors).length > 0) {
      return;
    }

    setSubmitting(true);

    try {
      const data = await registerUser({
        username: values.username.trim(),
        email: values.email.trim(),
        password: values.password,
      });

      // Al registrarse, entra directamente con su cuenta nueva
      login(data.user, data.token);
      navigate("/", { replace: true });
    } catch (error) {
      // La API puede decir qué campo falla (por ejemplo, "ese usuario ya existe")
      if (Object.keys(error.fieldErrors).length > 0) {
        setErrors(error.fieldErrors);
      } else {
        setFormError(error.message);
      }

      setSubmitting(false);
    }
  }

  let buttonText = "Crear cuenta";
  if (submitting) {
    buttonText = "Creando cuenta…";
  }

  return (
    <section className="page page--narrow">
      <div className="auth-panel">
        <p className="auth-panel__tag">Nuevo jugador</p>
        <h1>Crear cuenta</h1>
        <p className="auth-panel__text">Es gratis y solo te llevará un minuto.</p>

        <form onSubmit={handleSubmit} noValidate>
          <FormField
            id="username"
            label="Nombre de usuario"
            type="text"
            autoComplete="username"
            value={values.username}
            onChange={handleChange}
            error={errors.username}
            hint="Entre 3 y 20 caracteres: letras, números o guion bajo."
          />

          <FormField
            id="email"
            label="Correo electrónico"
            type="email"
            autoComplete="email"
            value={values.email}
            onChange={handleChange}
            error={errors.email}
          />

          <FormField
            id="password"
            label="Contraseña"
            type="password"
            autoComplete="new-password"
            value={values.password}
            onChange={handleChange}
            error={errors.password}
            hint="Mínimo 8 caracteres, con al menos una letra y un número."
          />

          <FormField
            id="confirmPassword"
            label="Repite la contraseña"
            type="password"
            autoComplete="new-password"
            value={values.confirmPassword}
            onChange={handleChange}
            error={errors.confirmPassword}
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
          ¿Ya tienes cuenta? <Link to="/login">Accede aquí</Link>
        </p>
      </div>
    </section>
  );
}
