import { test } from "node:test";
import assert from "node:assert/strict";
import request from "supertest";

// Se avisa de que estamos en modo test ANTES de cargar la aplicación
// (así morgan no escribe el registro de peticiones). Por eso el import es dinámico.
process.env.NODE_ENV = "test";
const { default: app } = await import("../app.js");

// Estos tests solo comprueban las capas que no necesitan base de datos ni RAWG:
// rutas, validadores, middleware de autenticación y manejador de errores.
// Así son rápidos y no tocan los datos reales.

test("GET /api/docs/ sirve la documentación de Swagger", async () => {
  try {
    const response = await request(app).get("/api/docs/");

    assert.equal(response.status, 200);
    assert.match(response.headers["content-type"], /text\/html/);
  } catch (error) {
    console.error("Error en el test de la documentación:", error.message);
    throw error;
  }
});

test("una ruta que no existe responde 404 con un mensaje", async () => {
  try {
    const response = await request(app).get("/api/ruta-inventada");

    assert.equal(response.status, 404);
    assert.equal(typeof response.body.message, "string");
  } catch (error) {
    console.error("Error en el test de ruta inexistente:", error.message);
    throw error;
  }
});

test("POST /api/auth/register sin datos responde 400 con la lista de errores", async () => {
  try {
    const response = await request(app).post("/api/auth/register").send({});

    assert.equal(response.status, 400);
    assert.ok(Array.isArray(response.body.errors));
    assert.ok(response.body.errors.length > 0);
  } catch (error) {
    console.error("Error en el test de registro vacío:", error.message);
    throw error;
  }
});

test("POST /api/auth/register con datos no válidos señala los campos incorrectos", async () => {
  try {
    const response = await request(app).post("/api/auth/register").send({
      username: "ab",
      email: "esto-no-es-un-correo",
      password: "corta",
    });

    assert.equal(response.status, 400);

    const fields = response.body.errors.map((item) => item.field);
    assert.ok(fields.includes("username"));
    assert.ok(fields.includes("email"));
    assert.ok(fields.includes("password"));
  } catch (error) {
    console.error("Error en el test de registro no válido:", error.message);
    throw error;
  }
});

test("POST /api/auth/login sin datos responde 400", async () => {
  try {
    const response = await request(app).post("/api/auth/login").send({});

    assert.equal(response.status, 400);
    assert.ok(Array.isArray(response.body.errors));
  } catch (error) {
    console.error("Error en el test de login vacío:", error.message);
    throw error;
  }
});

test("GET /api/auth/me sin token responde 401", async () => {
  try {
    const response = await request(app).get("/api/auth/me");

    assert.equal(response.status, 401);
    assert.equal(typeof response.body.message, "string");
  } catch (error) {
    console.error("Error en el test de /me sin token:", error.message);
    throw error;
  }
});

test("GET /api/favorites sin token responde 401", async () => {
  try {
    const response = await request(app).get("/api/favorites");

    assert.equal(response.status, 401);
  } catch (error) {
    console.error("Error en el test de favoritos sin token:", error.message);
    throw error;
  }
});

test("POST /api/favorites sin token responde 401", async () => {
  try {
    const response = await request(app)
      .post("/api/favorites")
      .send({ rawgId: 3498 });

    assert.equal(response.status, 401);
  } catch (error) {
    console.error("Error en el test de añadir favorito sin token:", error.message);
    throw error;
  }
});

test("GET /api/favorites con un token falso responde 401", async () => {
  try {
    const response = await request(app)
      .get("/api/favorites")
      .set("Authorization", "Bearer token.falso.inventado");

    assert.equal(response.status, 401);
  } catch (error) {
    console.error("Error en el test de token falso:", error.message);
    throw error;
  }
});

test("GET /api/games/abc (identificador no numérico) responde 400", async () => {
  try {
    const response = await request(app).get("/api/games/abc");

    assert.equal(response.status, 400);
  } catch (error) {
    console.error("Error en el test de identificador no válido:", error.message);
    throw error;
  }
});
