import { useState } from "react";

// Muestra la portada de un juego. Si la imagen no carga, enseña un aviso.
// Al usarlo con otro juego, pásale una "key" distinta para que se reinicie.
export default function GameImage({ url, alt = "" }) {
  const [failed, setFailed] = useState(false);

  function handleError() {
    setFailed(true);
  }

  if (!url || failed) {
    return <span className="no-image">Sin imagen</span>;
  }

  return <img src={url} alt={alt} loading="lazy" onError={handleError} />;
}
