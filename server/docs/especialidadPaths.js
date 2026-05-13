const EspecialidadSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombre: { type: "string", example: "Cardiología" },
    duracionTurnoEnMins: { type: "integer", example: 30 },
    costoConsulta: { type: "number", example: 15000 }
  }
};

export default {
  "/especialidades": {
    get: {
      tags: ["Especialidades"],
      summary: "Obtiene todas las especialidades",
      description: "Retorna la lista completa de especialidades registradas.",

      responses: {
        200: {
          description: "Lista de especialidades obtenida correctamente",
          content: {
            "application/json": {
              schema: { type: "array", items: EspecialidadSchema }
            }
          }
        }
      }
    },

    post: {
      tags: ["Especialidades"],
      summary: "Crea una especialidad",
      description: "Registra una nueva especialidad en el sistema.",

      requestBody: {
        required: true,

        content: {
          "application/json": {
            schema: {
              type: "object",

              properties: {
                nombre: {
                  type: "string"
                },

                duracionTurnoEnMins: {
                  type: "integer"
                },

                costoConsulta: {
                  type: "number"
                }
              },

              required: [
                "nombre",
                "duracionTurnoEnMins",
                "costoConsulta"
              ]
            },

            example: {
              nombre: "Podología",
              duracionTurnoEnMins: 10,
              costoConsulta: 15000
            }
          }
        }
      },

      responses: {
        201: {
          description: "Especialidad creada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: EspecialidadSchema
                }
              }
            }
          }
        },

        400: {
          description: "Faltan campos requeridos o datos inválidos"
        },

        409: {
          description: "La especialidad ya existe"
        }
      }
    }
  },

  "/especialidades/{id}": {
    get: {
      tags: ["Especialidades"],
      summary: "Obtiene una especialidad por ID",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,

          description: "ID de la especialidad",

          schema: {
            type: "string"
          }
        }
      ],

      responses: {
        200: {
          description: "Especialidad encontrada",
          content: {
            "application/json": { schema: EspecialidadSchema }
          }
        },

        404: {
          description: "Especialidad no encontrada"
        }
      }
    },

    put: {
      tags: ["Especialidades"],
      summary: "Actualiza una especialidad",
      description: "Actualiza la información de una especialidad existente.",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,

          description: "ID de la especialidad",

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
                nombre: {
                  type: "string"
                },

                duracionTurnoEnMins: {
                  type: "integer"
                },

                costoConsulta: {
                  type: "number"
                }
              }
            },

            example: {
              nombre: "Dermatología",
              duracionTurnoEnMins: 45,
              costoConsulta: 18000
            }
          }
        }
      },

      responses: {
        200: {
          description: "Especialidad actualizada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: EspecialidadSchema
                }
              }
            }
          }
        },

        400: {
          description: "Datos inválidos"
        },

        404: {
          description: "Especialidad no encontrada"
        },

        409: {
          description: "Ya existe una especialidad con ese nombre"
        }
      }
    },

    delete: {
      tags: ["Especialidades"],
      summary: "Elimina una especialidad",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,

          description: "ID de la especialidad",

          schema: {
            type: "string"
          }
        }
      ],

      responses: {
        200: {
          description: "Especialidad eliminada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: EspecialidadSchema
                }
              }
            }
          }
        },

        404: {
          description: "Especialidad no encontrada"
        }
      }
    }
  }
};
