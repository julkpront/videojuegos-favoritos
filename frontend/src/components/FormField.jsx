// Campo de formulario: etiqueta, entrada, ayuda y mensaje de error.
// El resto de propiedades (type, value, onChange...) pasan directamente al <input>.
export default function FormField({ id, label, error, hint, ...inputProps }) {
  const hintId = `${id}-hint`;
  const errorId = `${id}-error`;
  let describedBy = undefined;

  if (hint) {
    describedBy = hintId;
  }

  if (error) {
    describedBy = errorId;
  }

  return (
    <div className="field">
      <label htmlFor={id}>{label}</label>
      <input
        id={id}
        name={id}
        aria-invalid={Boolean(error)}
        aria-describedby={describedBy}
        {...inputProps}
      />
      {hint && !error && (
        <p id={hintId} className="field__hint">
          {hint}
        </p>
      )}
      {error && (
        <p id={errorId} className="field__error" role="alert">
          {error}
        </p>
      )}
    </div>
  );
}
