const PlanResumenSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombre: { type: "string", example: "Plan 210" }
  }
};

const ObraSocialSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombre: { type: "string", example: "OSDE" },
    planes: {
      type: "array",
      items: PlanResumenSchema
    }
  }
};

export default {
  "/obrasSociales": {
    get: {
      tags: ["Obras Sociales"],
      summary: "Obtiene todas las obras sociales",
      description: "Retorna la lista completa de obras sociales con sus planes asociados.",

      responses: {
        200: {
          description: "Lista de obras sociales obtenida correctamente",
          content: {
            "application/json": {
              schema: { type: "array", items: ObraSocialSchema }
            }
          }
        }
      }
    },

    post: {
      tags: ["Obras Sociales"],
      summary: "Crea una obra social",
      description: "Registra una nueva obra social. Opcionalmente puede recibir un listado de IDs de planes preexistentes para asociar.",

      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                nombre: { type: "string" },
                planes: {
                  type: "array",
                  items: { type: "string", description: "ID de un Plan existente" }
                }
              },
              required: ["nombre"]
            },
            example: {
              nombre: "Swiss Medical",
              planes: ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"]
            }
          }
        }
      },

      responses: {
        201: {
          description: "Obra social creada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: ObraSocialSchema
                }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        409: { description: "Ya existe una obra social con ese nombre" }
      }
    }
  },

  "/obrasSociales/{id}": {
    get: {
      tags: ["Obras Sociales"],
      summary: "Obtiene una obra social por ID",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "ID de la obra social",
          schema: { type: "string" }
        }
      ],

      responses: {
        200: {
          description: "Obra social encontrada",
          content: {
            "application/json": { schema: ObraSocialSchema }
          }
        },
        404: { description: "Obra social no encontrada" }
      }
    },

    put: {
      tags: ["Obras Sociales"],
      summary: "Actualiza una obra social",
      description: "Actualiza la información de una obra social existente.",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "ID de la obra social",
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
                planes: {
                  type: "array",
                  items: { type: "string", description: "ID de un Plan existente" }
                }
              }
            },
            example: {
              nombre: "OSDE",
              planes: ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012", "507f1f77bcf86cd799439013"]
            }
          }
        }
      },

      responses: {
        200: {
          description: "Obra social actualizada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: ObraSocialSchema
                }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Obra social no encontrada" }
      }
    },

    delete: {
      tags: ["Obras Sociales"],
      summary: "Elimina una obra social",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "ID de la obra social",
          schema: { type: "string" }
        }
      ],

      responses: {
        200: {
          description: "Obra social eliminada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: ObraSocialSchema
                }
              }
            }
          }
        },
        404: { description: "Obra social no encontrada" }
      }
    }
  },

  "/obrasSociales/{id}/planes": {
    patch: {
      tags: ["Obras Sociales"],
      summary: "Agrega un plan a una obra social",
      description: "Vincula un plan existente al listado de planes ofrecidos por la obra social.",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "ID de la obra social",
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
                planId: { type: "string", description: "ID del plan a agregar" }
              },
              required: ["planId"]
            },
            example: { planId: "507f1f77bcf86cd799439013" }
          }
        }
      },

      responses: {
        200: {
          description: "Plan agregado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: ObraSocialSchema
                }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Obra social o plan no encontrado" },
        409: { description: "El plan ya pertenece a la obra social" }
      }
    },

    delete: {
      tags: ["Obras Sociales"],
      summary: "Quita un plan de una obra social",
      description: "Desvincula un plan del listado de planes ofrecidos por la obra social.",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          description: "ID de la obra social",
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
                planId: { type: "string", description: "ID del plan a quitar" }
              },
              required: ["planId"]
            },
            example: { planId: "507f1f77bcf86cd799439013" }
          }
        }
      },

      responses: {
        200: {
          description: "Plan eliminado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: ObraSocialSchema
                }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Obra social o plan no encontrado" }
      }
    }
  }
};
