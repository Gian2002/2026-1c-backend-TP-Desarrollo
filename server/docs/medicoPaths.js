export default {
  "/medicos": {
    get: {
      tags: ["Médicos"],
      summary: "Obtiene todos los médicos",
      description: "Retorna la lista completa de médicos registrados.",

      responses: {
        200: {
          description: "Lista de médicos obtenida correctamente"
        }
      }
    },

    post: {
      tags: ["Médicos"],
      summary: "Crea un médico",
      description: "Registra un nuevo médico en el sistema.",

      requestBody: {
        required: true,

        content: {
          "application/json": {
            schema: {
              type: "object",

              properties: {
                usuario: {
                  type: "object",
                  nullable: true
                },

                matricula: {
                  type: "string"
                },

                nombre: {
                  type: "string"
                },

                especialidades: {
                  type: "array",

                  items: {
                    type: "object"
                  }
                },

                practicas: {
                  type: "array",

                  items: {
                    type: "object"
                  }
                },

                sedes: {
                  type: "array",

                  items: {
                    type: "object"
                  }
                },

                disponibilidades: {
                  type: "array",

                  items: {
                    type: "object"
                  }
                }
              },

              required: ["matricula", "nombre"]
            },

            example: {
              usuario: null,
              matricula: "123425",
              nombre: "Dr.House",
              especialidades: [],
              practicas: [],
              sedes: [],
              disponibilidades: []
            }
          }
        }
      },

      responses: {
        201: {
          description: "Médico creado correctamente"
        },

        400: {
          description: "Datos inválidos"
        }
      }
    }
  },

  "/medicos/{id}": {
    get: {
      tags: ["Médicos"],
      summary: "Obtiene un médico por ID",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,

          description: "ID del médico",

          schema: {
            type: "integer"
          }
        }
      ],

      responses: {
        200: {
          description: "Médico encontrado"
        },

        404: {
          description: "Médico no encontrado"
        }
      }
    },

    put: {
      tags: ["Médicos"],
      summary: "Actualiza un médico",
      description: "Actualiza la información de un médico existente.",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,

          description: "ID del médico",

          schema: {
            type: "integer"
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
                id: {
                  type: "integer"
                },

                usuario: {
                  type: "object",
                  nullable: true
                },

                matricula: {
                  type: "string"
                },

                nombre: {
                  type: "string"
                },

                especialidades: {
                  type: "array",

                  items: {
                    type: "object"
                  }
                },

                practicas: {
                  type: "array",

                  items: {
                    type: "object"
                  }
                },

                sedes: {
                  type: "array",

                  items: {
                    type: "object"
                  }
                },

                disponibilidades: {
                  type: "array",

                  items: {
                    type: "object"
                  }
                }
              }
            },

            example: {
              id: 5,
              usuario: null,
              matricula: "12345",
              nombre: "Dr.Mouse",
              especialidades: [],
              practicas: [],
              sedes: [],
              disponibilidades: []
            }
          }
        }
      },

      responses: {
        200: {
          description: "Médico actualizado correctamente"
        },

        400: {
          description: "Datos inválidos"
        },

        404: {
          description: "Médico no encontrado"
        }
      }
    },

    delete: {
      tags: ["Médicos"],
      summary: "Elimina un médico",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,

          description: "ID del médico",

          schema: {
            type: "integer"
          }
        }
      ],

      responses: {
        200: {
          description: "Médico eliminado correctamente"
        },

        404: {
          description: "Médico no encontrado"
        }
      }
    }
  },

  "/medicos/{id}/disponibilidades": {
    get: {
      tags: ["Médicos"],
      summary: "Obtiene disponibilidades de un médico",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,

          description: "ID del médico",

          schema: {
            type: "integer"
          }
        }
      ],

      responses: {
        200: {
          description: "Disponibilidades obtenidas correctamente"
        },

        404: {
          description: "Médico no encontrado"
        }
      }
    },

    post: {
      tags: ["Médicos"],
      summary: "Agrega disponibilidades a un médico",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,

          description: "ID del médico",

          schema: {
            type: "integer"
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
                disponibilidades: {
                  type: "array",

                  items: {
                    type: "object",

                    properties: {
                      diaSemana: {
                        type: "string",
                        enum: [
                          "LUNES",
                          "MARTES",
                          "MIERCOLES",
                          "JUEVES",
                          "VIERNES",
                          "SABADO",
                          "DOMINGO"
                        ]
                      },

                      horaDesde: {
                        type: "string",
                        example: "08:00"
                      },

                      horaHasta: {
                        type: "string",
                        example: "19:00"
                      }
                    }
                  }
                }
              }
            },

            example: {
              disponibilidades: [
                {
                  diaSemana: "LUNES",
                  horaDesde: "08:00",
                  horaHasta: "19:00"
                },

                {
                  diaSemana: "MIERCOLES",
                  horaDesde: "10:00",
                  horaHasta: "20:00"
                }
              ]
            }
          }
        }
      },

      responses: {
        201: {
          description: "Disponibilidad agregada correctamente"
        },

        400: {
          description: "Datos inválidos"
        },

        404: {
          description: "Médico no encontrado"
        }
      }
    }
  },

  "/medicos/{id}/turnos": {
    get: {
      tags: ["Médicos"],
      summary: "Obtiene turnos de un médico",

      parameters: [
        {
          name: "id",
          in: "path",
          required: true,

          description: "ID del médico",

          schema: {
            type: "integer"
          }
        }
      ],

      responses: {
        200: {
          description: "Turnos obtenidos correctamente"
        },

        404: {
          description: "Médico no encontrado"
        }
      }
    }
  }
}