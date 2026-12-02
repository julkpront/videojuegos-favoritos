# Fase 1: Videojuegos favoritos

Proyecto final del curso de Full Stack. Documento de la Fase 1: idea, funcionalidades, modelo de datos y bocetos.

---

## 1. Idea

**Videojuegos favoritos** es una web donde cualquier persona puede explorar videojuegos y, si crea una cuenta, guardar sus favoritos y marcar cuáles ya ha completado.

Los datos de los juegos (título, imagen, géneros, plataformas...) vienen de la API pública de [RAWG](https://rawg.io/apidocs). Los usuarios y sus favoritos se guardan en nuestra propia base de datos.

## 2. Funcionalidades

1. **Autenticación:** registro y acceso de usuarios, con contraseña cifrada y sesión mediante token JWT.
2. **Búsqueda con filtros:** por texto, género y plataforma, con ordenación y paginación.
3. **Guardar favoritos:** desde la lista de juegos o desde el detalle de un juego.
4. **Mostrar favoritos:** cada usuario ve únicamente los suyos.
5. **Check de completados:** un favorito se puede marcar como completado, y la lista se puede filtrar por ello.

## 3. Modelo de datos

```mermaid
erDiagram
    usuarios ||--o{ favoritos : "guarda"
    juegos ||--o{ favoritos : "aparece en"

    usuarios {
        int id PK
        varchar nombre_usuario UK
        varchar correo UK
        varchar contrasena_hash
    }
    juegos {
        int id_rawg PK
        varchar titulo
        varchar imagen
        date fecha_lanzamiento
        numeric puntuacion
    }
    favoritos {
        int id PK
        int usuario_id FK
        int juego_id FK
        boolean completado
        timestamp creado_en
    }
```

- Un **usuario** puede tener muchos **favoritos**, y un **juego** puede estar en los favoritos de muchos usuarios.
- Entre usuarios y juegos hay por tanto una relación **muchos a muchos**, que se resuelve con la tabla intermedia `favoritos`.
- La restricción `UNIQUE (usuario_id, juego_id)` impide que un usuario guarde dos veces el mismo juego.
- La columna `creado_en` de `favoritos` guarda el momento exacto (fecha y hora) en que se añadió el favorito. La rellena la base de datos automáticamente y sirve para mostrar primero los últimos favoritos añadidos.
- La tabla `juegos` guarda una copia mínima de cada juego favorito para poder mostrar los favoritos sin consultar RAWG cada vez.

## 4. Bocetos de las pantallas

Versión móvil (mobile-first). En pantallas grandes, las tarjetas se reparten en varias columnas.

### 4.1 Explorar (`/`)

![Boceto de la pantalla Explorar](bocetos/explorar.png)

Buscador, filtros de género y plataforma, ordenación y paginación. La estrella ☆ significa "no está en favoritos" y ★ "ya está en favoritos". Si no has iniciado sesión, pulsar la estrella lleva a la pantalla de acceso.

### 4.2 Detalle del juego (`/juego/:idRawg`)

![Boceto de la pantalla Detalle](bocetos/detalle.png)

Información completa del juego y botón para añadirlo o quitarlo de favoritos.

### 4.3 Acceso (`/acceso`)

![Boceto de la pantalla Acceso](bocetos/acceso.png)

### 4.4 Registro (`/registro`)

![Boceto de la pantalla Registro](bocetos/registro.png)

Los mensajes de error de cada campo aparecen debajo de él.

### 4.5 Favoritos (`/favoritos`, solo con sesión iniciada)

![Boceto de la pantalla Favoritos](bocetos/favoritos.png)

Lista paginada de los favoritos del usuario, con el check de completado, el filtro (todos o completados) y el botón para quitar. Si no hay favoritos, se muestra un mensaje con un enlace para ir a explorar.
