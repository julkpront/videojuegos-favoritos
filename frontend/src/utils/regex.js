// Las mismas expresiones regulares que usa el backend (backend/src/utils/regex.js).
// Así el formulario avisa de los errores antes de enviar nada al servidor.

// Entre 3 y 20 caracteres: letras, números o guion bajo
export const usernamePattern = /^[a-zA-Z0-9_]{3,20}$/;

// Algo@algo.algo, sin espacios
export const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

// Mínimo 8 caracteres, con al menos una letra y un número
export const passwordPattern = /^(?=.*[A-Za-z])(?=.*\d).{8,}$/;
