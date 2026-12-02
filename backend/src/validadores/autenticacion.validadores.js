import { body } from "express-validator";
import {
  patronNombreUsuario,
  patronCorreo,
  patronContrasena,
} from "../utilidades/expresionesRegulares.js";

// Reglas para el registro: cada body("campo") define las reglas de un campo
export const validarRegistro = [
  body("nombreUsuario")
    .trim()
    .matches(patronNombreUsuario)
    .withMessage("El nombre de usuario debe tener entre 3 y 20 caracteres: letras, números y guion bajo."),
  body("correo")
    .trim()
    .matches(patronCorreo)
    .withMessage("El correo no tiene un formato válido."),
  body("contrasena")
    .matches(patronContrasena)
    .withMessage("La contraseña debe tener mínimo 8 caracteres, con al menos una letra y un número."),
];

// Reglas para el acceso: aquí solo exigimos que no estén vacíos
export const validarAcceso = [
  body("identificador")
    .trim()
    .notEmpty()
    .withMessage("Escribe tu usuario o tu correo."),
  body("contrasena")
    .notEmpty()
    .withMessage("Escribe tu contraseña."),
];