import { request } from "./apiClient.js";

// POST /api/auth/register  ->  { user, token }
export async function registerUser({ username, email, password }) {
  try {
    return await request("/api/auth/register", {
      method: "POST",
      body: { username, email, password },
    });
  } catch (error) {
    console.error("Error en registerUser:", error.message);
    throw error;
  }
}

// POST /api/auth/login  ->  { user, token }
// "identifier" puede ser el nombre de usuario o el correo
export async function loginUser({ identifier, password }) {
  try {
    return await request("/api/auth/login", {
      method: "POST",
      body: { identifier, password },
    });
  } catch (error) {
    console.error("Error en loginUser:", error.message);
    throw error;
  }
}
