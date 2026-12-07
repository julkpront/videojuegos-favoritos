import { apiUrl } from "../config/api.js";

// Clave con la que guardamos el token en el navegador (localStorage)
const tokenKey = "videojuegos_token";

// Función que avisa a la sesión cuando el servidor rechaza el token
let unauthorizedHandler = null;

export function getStoredToken() {
  return localStorage.getItem(tokenKey);
}

export function saveToken(token) {
  localStorage.setItem(tokenKey, token);
}

export function removeToken() {
  localStorage.removeItem(tokenKey);
}

// AuthContext usa esta función para cerrar la sesión automáticamente
// cuando el token ha caducado o ya no es válido.
export function setUnauthorizedHandler(handler) {
  unauthorizedHandler = handler;
}

// Error propio con el código HTTP y los errores por campo que envía la API
export class ApiError extends Error {
  constructor(message, status, fieldErrors) {
    super(message);
    this.name = "ApiError";
    this.status = status;
    this.fieldErrors = fieldErrors || {};
  }
}

// Lee el cuerpo de la respuesta como JSON. Si no es JSON, devuelve null.
async function readJson(response) {
  try {
    return await response.json();
  } catch (error) {
    return null;
  }
}

// Saca el mensaje de error que mostraremos al usuario.
// Nuestra API responde { message } o { errors: [{ field, message }] }.
function buildMessage(data, status) {
  if (data && data.message) {
    return data.message;
  }

  if (data && Array.isArray(data.errors) && data.errors.length > 0) {
    return data.errors[0].message;
  }

  return `Ha ocurrido un error inesperado (código ${status}).`;
}

// Convierte la lista de errores en un objeto { campo: mensaje }
function buildFieldErrors(data) {
  const fieldErrors = {};

  if (data && Array.isArray(data.errors)) {
    for (const item of data.errors) {
      if (item.field && !fieldErrors[item.field]) {
        fieldErrors[item.field] = item.message;
      }
    }
  }

  return fieldErrors;
}

// Función central: todas las peticiones a la API pasan por aquí.
// Añade el token si lo hay y convierte los fallos en ApiError.
export async function request(path, options = {}) {
  const { method = "GET", body, params } = options;

  try {
    const url = new URL(`${apiUrl}${path}`);

    // Añadimos a la URL solo los parámetros que traen valor
    if (params) {
      for (const [name, value] of Object.entries(params)) {
        if (value !== undefined && value !== null && value !== "") {
          url.searchParams.set(name, value);
        }
      }
    }

    const headers = {};
    const token = getStoredToken();

    if (token) {
      headers.Authorization = `Bearer ${token}`;
    }

    const init = { method, headers };

    if (body !== undefined) {
      headers["Content-Type"] = "application/json";
      init.body = JSON.stringify(body);
    }

    const response = await fetch(url, init);
    const data = await readJson(response);

    if (!response.ok) {
      // Si enviamos un token y el servidor lo rechaza, la sesión ya no vale
      if (response.status === 401 && token && unauthorizedHandler) {
        unauthorizedHandler();
      }

      throw new ApiError(
        buildMessage(data, response.status),
        response.status,
        buildFieldErrors(data)
      );
    }

    return data;
  } catch (error) {
    // Los errores de la API se dejan pasar tal cual
    if (error instanceof ApiError) {
      throw error;
    }

    // Cualquier otro fallo (sin internet, servidor apagado...) lo traducimos
    throw new ApiError(
      "No se pudo conectar con el servidor. Comprueba tu conexión e inténtalo de nuevo.",
      0
    );
  }
}
