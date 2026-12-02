import { body } from "express-validator";
import {
  usernamePattern,
  emailPattern,
  passwordPattern,
} from "../utils/regex.js";

// Reglas para el registro: cada body("campo") define las reglas de un campo
export const validateRegister = [
  body("username")
    .trim()
    .matches(usernamePattern)
    .withMessage("El nombre de usuario debe tener entre 3 y 20 caracteres: letras, números y guion bajo."),
  body("email")
    .trim()
    .matches(emailPattern)
    .withMessage("El correo no tiene un formato válido."),
  body("password")
    .matches(passwordPattern)
    .withMessage("La contraseña debe tener mínimo 8 caracteres, con al menos una letra y un número."),
];

// Reglas para el acceso: aquí solo exigimos que no estén vacíos
export const validateLogin = [
  body("identifier")
    .trim()
    .notEmpty()
    .withMessage("Escribe tu usuario o tu correo."),
  body("password")
    .notEmpty()
    .withMessage("Escribe tu contraseña."),
];
