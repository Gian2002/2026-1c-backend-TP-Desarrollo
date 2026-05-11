export default {
  "/especialidades": {
    get: {
      tags: ["Especialidades"],
      summary: "Obtiene todas las especialidades",
      description: "Retorna la lista completa de especialidades registradas.",

      responses: {
        200: {
          description: "Lista de especialidades obtenida correctamente"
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
              nombre: "Cardiología",
              duracionTurnoEnMins: 30,
              costoConsulta: 15000
            }
          }
        }
      },

      responses: {
        201: {
          description: "Especialidad creada correctamente"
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
          description: "Especialidad encontrada"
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
          description: "Especialidad actualizada correctamente"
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
          description: "Especialidad eliminada correctamente"
        },

        404: {
          description: "Especialidad no encontrada"
        }
      }
    }
  }
};