import express from "express";
import swaggerUiExpress from "swagger-ui-express";
import swaggerDocument from "../docs/api-docs.js";

export function swaggerRouter() {
  const router = express.Router();

  router.use("/api-docs", swaggerUiExpress.serve);

  router.get(
    "/api-docs",
    swaggerUiExpress.setup(swaggerDocument)
  );

  return router;
}