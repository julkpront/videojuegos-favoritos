import { Router } from "express";
import { registrar, acceder, yo } from "../controladores/autenticacion.controlador.js";
import { validarRegistro, validarAcceso } from "../validadores/autenticacion.validadores.js";
import { validarCampos } from "../middlewares/validarCampos.js";
import { verificarToken } from "../middlewares/verificarToken.js";

// Un enrutador agrupa las rutas de un mismo tema
const rutasAutenticacion = Router();

rutasAutenticacion.post("/registro", validarRegistro, validarCampos, registrar);
rutasAutenticacion.post("/acceso", validarAcceso, validarCampos, acceder);
rutasAutenticacion.get("/yo", verificarToken, yo);

export default rutasAutenticacion;