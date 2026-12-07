// Botones para pasar de página. No se muestra si solo hay una.
export default function Pagination({ page, totalPages, onChange }) {
  if (totalPages <= 1) {
    return null;
  }

  const hasPrevious = page > 1;
  const hasNext = page < totalPages;

  return (
    <nav className="pagination" aria-label="Paginación">
      <button
        type="button"
        className="btn btn--ghost btn--small"
        onClick={() => onChange(page - 1)}
        disabled={!hasPrevious}
      >
        ◀ Anterior
      </button>

      <span className="pagination__info">
        Página <strong>{page}</strong> de {totalPages.toLocaleString("es-ES")}
      </span>

      <button
        type="button"
        className="btn btn--ghost btn--small"
        onClick={() => onChange(page + 1)}
        disabled={!hasNext}
      >
        Siguiente ▶
      </button>
    </nav>
  );
}
