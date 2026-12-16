import { Router } from "express";
import { z } from "zod";
import { USER_ROLES } from "../config/constants.js";
import { env } from "../config/environment.js";
import { requireAuth } from "../middlewares/auth.middleware.js";
import { requireRole } from "../middlewares/role.middleware.js";
import { Device } from "../models/device.model.js";
import { asyncHandler } from "../middlewares/async-handler.js";
import { validateRequest } from "../middlewares/validate.middleware.js";
import { createDeviceSchema } from "../validators/device.validator.js";
import { createDeviceWithDuplicateCheck } from "../services/device-duplicate.service.js";
import { createDeviceDuplicateRouter } from "./device-duplicate.routes.js";
import { createDeviceHealthRouter } from "./device-health.routes.js";

const checks = Router();
// El módulo de login emite ADMINISTRATOR y OPERATOR. El inventario anterior
// utiliza los valores de USER_ROLES en español.
const requireAdmin = requireRole([USER_ROLES.ADMINISTRATOR, "ADMINISTRATOR"]);
checks.use((req, res, next) => {
  if (env.NODE_ENV === "production" && !process.env.JWT_SECRET) {
    return res.status(503).json({ success: false, message: "Autenticación sin configurar." });
  }
  next();
});
checks.post(
  "/",
  requireAuth,
  requireAdmin,
  validateRequest(createDeviceSchema),
  asyncHandler(async (req, res) => {
    if (req.body.ipAddress?.includes("%")) {
      return res.status(400).json({ success: false, message: "Dirección IP no válida." });
    }
    const device = await createDeviceWithDuplicateCheck(req.body, {
      events: req.app.get("deviceEvents"),
    });
    res.status(201).json({ success: true, data: device });
  }),
);

checks.use(createDeviceDuplicateRouter({
  authenticate: requireAuth,
  authorizeAdmin: requireAdmin,
}));
checks.use(createDeviceHealthRouter({
  authenticate: requireAuth,
  idParamSchema: z.object({ id: z.string().regex(/^[a-f\d]{24}$/i) }),
  getDeviceById: (id) => Device.findById(id).select("_id isDeleted").lean(),
}));

export default checks;
