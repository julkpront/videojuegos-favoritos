import { Router } from "express";
import { register, login, me } from "../controllers/auth.controller.js";
import { validateRegister, validateLogin } from "../validators/auth.validators.js";
import { validateFields } from "../middlewares/validateFields.js";
import { verifyToken } from "../middlewares/verifyToken.js";

// Un enrutador agrupa las rutas de un mismo tema
const authRoutes = Router();

authRoutes.post("/register", validateRegister, validateFields, register);
authRoutes.post("/login", validateLogin, validateFields, login);
authRoutes.get("/me", verifyToken, me);

export default authRoutes;
