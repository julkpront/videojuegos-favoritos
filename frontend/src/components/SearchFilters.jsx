import { useEffect, useState } from "react";
import { translateGenre } from "../utils/translations.js";

// Formas de ordenar. Los valores son los que acepta nuestra API.
const orderingOptions = [
  { value: "", label: "Relevancia" },
  { value: "-rating", label: "Mejor valorados" },
  { value: "-metacritic", label: "Mejor crítica (Metacritic)" },
  { value: "-released", label: "Más recientes" },
  { value: "released", label: "Más antiguos" },
  { value: "-added", label: "Más añadidos" },
  { value: "name", label: "Nombre (A-Z)" },
  { value: "-name", label: "Nombre (Z-A)" },
];

// Formulario de búsqueda: texto, género, plataforma y ordenación.
// No busca solo al escribir: lo hace al pulsar el botón, para ahorrar peticiones a RAWG.
export default function SearchFilters({ values, genres, platforms, onSearch, onClear }) {
  const [draft, setDraft] = useState(values);

  // Si los filtros cambian desde fuera (botón "atrás", limpiar...), actualizamos el formulario
  useEffect(() => {
    setDraft({
      search: values.search,
      genre: values.genre,
      platform: values.platform,
      ordering: values.ordering,
    });
  }, [values.search, values.genre, values.platform, values.ordering]);

  function handleChange(event) {
    setDraft({ ...draft, [event.target.name]: event.target.value });
  }

  function handleSubmit(event) {
    event.preventDefault();
    onSearch({ ...draft, search: draft.search.trim() });
  }

  return (
    <form className="filters" onSubmit={handleSubmit} role="search">
      <div className="field field--search">
        <label htmlFor="search">Buscar un juego</label>
        <input
          id="search"
          name="search"
          type="search"
          placeholder="Zelda, Hollow Knight, Portal…"
          maxLength={100}
          value={draft.search}
          onChange={handleChange}
        />
      </div>

      <div className="field">
        <label htmlFor="genre">Género</label>
        <select id="genre" name="genre" value={draft.genre} onChange={handleChange}>
          <option value="">Todos</option>
          {genres.map((genre) => (
            <option key={genre.id} value={genre.id}>
              {translateGenre(genre.name)}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="platform">Plataforma</label>
        <select id="platform" name="platform" value={draft.platform} onChange={handleChange}>
          <option value="">Todas</option>
          {platforms.map((platform) => (
            <option key={platform.id} value={platform.id}>
              {platform.name}
            </option>
          ))}
        </select>
      </div>

      <div className="field">
        <label htmlFor="ordering">Ordenar por</label>
        <select id="ordering" name="ordering" value={draft.ordering} onChange={handleChange}>
          {orderingOptions.map((option) => (
            <option key={option.value} value={option.value}>
              {option.label}
            </option>
          ))}
        </select>
      </div>

      <div className="filters__buttons">
        <button type="submit" className="btn btn--primary">
          Buscar
        </button>
        <button type="button" className="btn btn--ghost" onClick={onClear}>
          Limpiar
        </button>
      </div>
    </form>
  );
}
