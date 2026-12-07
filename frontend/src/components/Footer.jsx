export default function Footer() {
  const year = new Date().getFullYear();

  return (
    <footer className="footer">
      <div className="footer__inner">
        <p>Proyecto final del curso Full Stack · {year}</p>
        <p>
          Datos e imágenes de videojuegos:{" "}
          <a href="https://rawg.io" target="_blank" rel="noopener noreferrer">
            RAWG
          </a>
        </p>
      </div>
    </footer>
  );
}
