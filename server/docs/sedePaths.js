const SedeSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombre: { type: "string", example: "Sede Centro" },
    direccion: { type: "string", example: "Av. Corrientes 1234, CABA" }
  }
};

export default {
  "/sedes": {
    get: {
      tags: ["Sedes"],
      summary: "Obtiene todas las sedes",
      description: "Retorna la lista completa de sedes registradas.",

      responses: {
        200: {
          description: "Lista de sedes obtenida correctamente",
          content: {
            "application/json": {
              schema: { type: "array", items: SedeSchema }
            }
          }
        }
      }
    },

    post: {
      tags: ["Sedes"],
      summary: "Crea una sede",
      description: "Registra una nueva sede en el sistema.",

      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                nombre: { type: "string" },
                direccion: { type: "string" }
              },
              required: ["nombre", "direccion"]
            },
            example: {
              nombre: "Sede Belgrano",
              direccion: "Av. Cabildo 2500, CABA"
            }
          }
        }
      },

      responses: {
        201: {
          description: "Sede creada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: SedeSchema
                }
              }
            }
          }
        },
        400: { description: "Faltan campos requeridos o datos inválidos" },
        409: { description: "Ya existe una sede con ese nombre" }
      }
    }
  },

  "/sedes/{id}": {
    get: {
      tags: ["Sedes"],
      summary: "Obtiene una sede por ID",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "ID de la sede",
          schema: { type: "string" }
        }
      ],

      responses: {
        200: {
          description: "Sede encontrada",
          content: {
            "application/json": { schema: SedeSchema }
          }
        },
        404: { description: "Sede no encontrada" }
      }
    },

    put: {
      tags: ["Sedes"],
      summary: "Actualiza una sede",
      description: "Actualiza la información de una sede existente.",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "ID de la sede",
          schema: { type: "string" }
        }
      ],

      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                nombre: { type: "string" },
                direccion: { type: "string" }
              }
            },
            example: {
              nombre: "Sede Belgrano Renovada",
              direccion: "Av. Cabildo 2550, CABA"
            }
          }
        }
      },

      responses: {
        200: {
          description: "Sede actualizada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: SedeSchema
                }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Sede no encontrada" }
      }
    },

    delete: {
      tags: ["Sedes"],
      summary: "Elimina una sede",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "ID de la sede",
          schema: { type: "string" }
        }
      ],

      responses: {
        200: {
          description: "Sede eliminada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: SedeSchema
                }
              }
            }
          }
        },
        404: { description: "Sede no encontrada" }
      }
    }
  }
};
