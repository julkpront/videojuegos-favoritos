// Mensaje para errores, avisos y pantallas vacías.
// type: "error", "info" o "empty"
export default function StatusMessage({ type = "info", title, children }) {
  const className = `status status--${type}`;
  let role = "status";

  if (type === "error") {
    role = "alert";
  }

  return (
    <div className={className} role={role}>
      {title && <h2 className="status__title">{title}</h2>}
      <div className="status__body">{children}</div>
    </div>
  );
}
