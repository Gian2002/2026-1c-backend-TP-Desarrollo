const PracticaSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    codigo: { type: "string", example: "ECO001" },
    nombre: { type: "string", example: "Ecografía abdominal" },
    duracionTurnoEnMins: { type: "integer", example: 40 },
    costo: { type: "number", example: 25000 }
  }
};

export default {
  "/practicas": {
    get: {
      tags: ["Prácticas"],
      summary: "Obtiene todas las prácticas",
      description: "Retorna la lista completa de prácticas registradas.",

      responses: {
        200: {
          description: "Lista de prácticas obtenida correctamente",
          content: {
            "application/json": {
              schema: { type: "array", items: PracticaSchema }
            }
          }
        }
      }
    },

    post: {
      tags: ["Prácticas"],
      summary: "Crea una práctica",
      description: "Registra una nueva práctica en el sistema.",

      requestBody: {
        required: true,

        content: {
          "application/json": {
            schema: {
              type: "object",

              properties: {
                codigo: {
                  type: "string"
                },

                nombre: {
                  type: "string"
                },

                duracionTurnoEnMins: {
                  type: "integer"
                },

                costo: {
                  type: "number"
                }
              },

              required: [
                "codigo",
                "nombre",
                "duracionTurnoEnMins",
                "costo"
              ]
            },

            example: {
              codigo: "ECO001",
              nombre: "Ecografía abdominal",
              duracionTurnoEnMins: 40,
              costo: 25000
            }
          }
        }
      },

      responses: {
        201: {
          description: "Práctica creada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: PracticaSchema
                }
              }
            }
          }
        },

        400: {
          description: "Faltan campos requeridos o datos inválidos"
        },

        409: {
          description: "Ya existe una práctica con ese código"
        }
      }
    }
  },

  "/practicas/{id}": {
    get: {
      tags: ["Prácticas"],
      summary: "Obtiene una práctica por ID",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,

          description: "ID de la práctica",

          schema: {
            type: "string"
          }
        }
      ],

      responses: {
        200: {
          description: "Práctica encontrada",
          content: {
            "application/json": { schema: PracticaSchema }
          }
        },

        404: {
          description: "Práctica no encontrada"
        }
      }
    },

    put: {
      tags: ["Prácticas"],
      summary: "Actualiza una práctica",
      description: "Actualiza la información de una práctica existente.",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,

          description: "ID de la práctica",

          schema: {
            type: "string"
          }
        }
      ],

      requestBody: {
        required: true,

        content: {
          "application/json": {
            schema: {
              type: "object",

              properties: {
                codigo: {
                  type: "string"
                },

                nombre: {
                  type: "string"
                },

                duracionTurnoEnMins: {
                  type: "integer"
                },

                costo: {
                  type: "number"
                }
              }
            },

            example: {
              codigo: "RX100",
              nombre: "Radiografía de tórax",
              duracionTurnoEnMins: 25,
              costo: 18000
            }
          }
        }
      },

      responses: {
        200: {
          description: "Práctica actualizada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: PracticaSchema
                }
              }
            }
          }
        },

        400: {
          description: "Datos inválidos"
        },

        404: {
          description: "Práctica no encontrada"
        },

        409: {
          description: "Ya existe una práctica con ese código"
        }
      }
    },

    delete: {
      tags: ["Prácticas"],
      summary: "Elimina una práctica",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,

          description: "ID de la práctica",

          schema: {
            type: "string"
          }
        }
      ],

      responses: {
        200: {
          description: "Práctica eliminada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: PracticaSchema
                }
              }
            }
          }
        },

        404: {
          description: "Práctica no encontrada"
        }
      }
    }
  }

};