import { validationResult } from "express-validator";

// Middleware: si alguna regla anterior falló, responde 400 con los errores
export function validateFields(req, res, next) {
  const result = validationResult(req);

  if (!result.isEmpty()) {
    const errors = result.array().map((error) => {
      return { field: error.path, message: error.msg };
    });
    return res.status(400).json({ errors });
  }

  // Todo correcto: pasamos al siguiente eslabón (el controlador)
  next();
}
