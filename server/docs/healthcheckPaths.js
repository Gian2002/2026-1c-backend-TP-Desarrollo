export default {
  "/healthcheck": {
    get: {
      tags: ["Healthcheck"],
      summary: "Verifica el estado del servicio",
      description: "Endpoint utilizado para comprobar que la API se encuentra operativa.",
      security: [],

      responses: {
        200: {
          description: "Servicio operativo",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  status: { type: "string", example: "ok" }
                }
              },
              example: { status: "ok" }
            }
          }
        }
      }
    }
  }
};
