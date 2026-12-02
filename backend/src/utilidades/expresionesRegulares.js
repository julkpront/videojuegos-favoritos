// Expresiones regulares para validar los datos de registro y acceso.
// El frontend usará las mismas, así validamos igual en los dos sitios.

// Entre 3 y 20 caracteres: letras, números y guion bajo
export const patronNombreUsuario = /^[a-zA-Z0-9_]{3,20}$/;

// Algo + @ + algo + punto + algo, sin espacios
export const patronCorreo = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mínimo 8 caracteres, con al menos una letra y un número
export const patronContrasena = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;