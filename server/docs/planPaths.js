const NIVEL_COBERTURA = ["TOTAL", "PARCIAL", "NO_CUBIERTA"];

const EspecialidadResumenSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombre: { type: "string", example: "Cardiología" }
  }
};

const PracticaResumenSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    codigo: { type: "string", example: "PRC-001" },
    nombre: { type: "string", example: "Electrocardiograma" }
  }
};

const CoberturaEspecialidadSchema = {
  type: "object",
  properties: {
    especialidad: EspecialidadResumenSchema,
    nivel: { type: "string", enum: NIVEL_COBERTURA, example: "PARCIAL" },
    porcentajeCobertura: { type: "number", example: 70 }
  }
};

const CoberturaPracticaSchema = {
  type: "object",
  properties: {
    practica: PracticaResumenSchema,
    nivel: { type: "string", enum: NIVEL_COBERTURA, example: "TOTAL" },
    porcentajeCobertura: { type: "number", example: 100 }
  }
};

const PlanSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombre: { type: "string", example: "Plan 210" },
    coberturasEspecialidad: {
      type: "array",
      items: CoberturaEspecialidadSchema
    },
    coberturasPractica: {
      type: "array",
      items: CoberturaPracticaSchema
    }
  }
};

export default {
  "/planes": {
    get: {
      tags: ["Planes"],
      summary: "Obtiene todos los planes",
      description: "Retorna la lista completa de planes con sus coberturas.",

      responses: {
        200: {
          description: "Lista de planes obtenida correctamente",
          content: {
            "application/json": {
              schema: { type: "array", items: PlanSchema }
            }
          }
        }
      }
    },

    post: {
      tags: ["Planes"],
      summary: "Crea un plan",
      description: "Registra un nuevo plan. Las coberturas pueden enviarse vacías y agregarse luego.",

      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                nombre: { type: "string" },
                coberturasEspecialidad: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      especialidadId: { type: "string" },
                      nivel: { type: "string", enum: NIVEL_COBERTURA },
                      porcentajeCobertura: { type: "number" }
                    },
                    required: ["especialidadId", "nivel"]
                  }
                },
                coberturasPractica: {
                  type: "array",
                  items: {
                    type: "object",
                    properties: {
                      practicaId: { type: "string" },
                      nivel: { type: "string", enum: NIVEL_COBERTURA },
                      porcentajeCobertura: { type: "number" }
                    },
                    required: ["practicaId", "nivel"]
                  }
                }
              },
              required: ["nombre"]
            },
            example: {
              nombre: "Plan 310",
              coberturasEspecialidad: [
                { especialidadId: "507f1f77bcf86cd799439011", nivel: "TOTAL" },
                { especialidadId: "507f1f77bcf86cd799439012", nivel: "PARCIAL", porcentajeCobertura: 60 }
              ],
              coberturasPractica: [
                { practicaId: "507f1f77bcf86cd799439011", nivel: "NO_CUBIERTA" }
              ]
            }
          }
        }
      },

      responses: {
        201: {
          description: "Plan creado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  message: { type: "string" },
                  data: PlanSchema
                }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        409: { description: "Ya existe un plan con ese nombre" }
      }
    }
  },

  "/planes/{id}": {
    get: {
      tags: ["Planes"],
      summary: "Obtiene un plan por ID",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del plan", schema: { type: "string" } }
      ],
      responses: {
        200: {
          description: "Plan encontrado",
          content: { "application/json": { schema: PlanSchema } }
        },
        404: { description: "Plan no encontrado" }
      }
    },

    put: {
      tags: ["Planes"],
      summary: "Actualiza un plan",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del plan", schema: { type: "string" } }
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                nombre: { type: "string" }
              }
            },
            example: { nombre: "Plan 310 Premium" }
          }
        }
      },
      responses: {
        200: {
          description: "Plan actualizado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: PlanSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Plan no encontrado" }
      }
    },

    delete: {
      tags: ["Planes"],
      summary: "Elimina un plan",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del plan", schema: { type: "string" } }
      ],
      responses: {
        200: {
          description: "Plan eliminado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: PlanSchema }
              }
            }
          }
        },
        404: { description: "Plan no encontrado" }
      }
    }
  },

  "/planes/{id}/coberturas-practica": {
    get: {
      tags: ["Planes"],
      summary: "Lista las coberturas de prácticas de un plan",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del plan", schema: { type: "string" } }
      ],
      responses: {
        200: {
          description: "Listado de coberturas de prácticas",
          content: {
            "application/json": {
              schema: { type: "array", items: CoberturaPracticaSchema }
            }
          }
        },
        404: { description: "Plan no encontrado" }
      }
    },

    post: {
      tags: ["Planes"],
      summary: "Agrega una cobertura de práctica al plan",
      description: "El campo porcentajeCobertura es requerido cuando el nivel es PARCIAL.",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del plan", schema: { type: "string" } }
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                practicaId: { type: "string" },
                nivel: { type: "string", enum: NIVEL_COBERTURA },
                porcentajeCobertura: { type: "number", minimum: 0, maximum: 100 }
              },
              required: ["practicaId", "nivel"]
            },
            example: { practicaId: "507f1f77bcf86cd799439011", nivel: "PARCIAL", porcentajeCobertura: 50 }
          }
        }
      },
      responses: {
        201: {
          description: "Cobertura agregada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: PlanSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Plan o práctica no encontrada" },
        409: { description: "La cobertura ya existe para esa práctica" }
      }
    }
  },

  "/planes/{id}/coberturas-practica/{practicaId}": {
    put: {
      tags: ["Planes"],
      summary: "Actualiza una cobertura de práctica",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del plan", schema: { type: "string" } },
        { name: "practicaId", in: "path", required: true, description: "ID de la práctica", schema: { type: "string" } }
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                nivel: { type: "string", enum: NIVEL_COBERTURA },
                porcentajeCobertura: { type: "number", minimum: 0, maximum: 100 }
              }
            },
            example: { nivel: "TOTAL" }
          }
        }
      },
      responses: {
        200: {
          description: "Cobertura actualizada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: CoberturaPracticaSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Plan, práctica o cobertura no encontrada" }
      }
    },

    delete: {
      tags: ["Planes"],
      summary: "Elimina una cobertura de práctica",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del plan", schema: { type: "string" } },
        { name: "practicaId", in: "path", required: true, description: "ID de la práctica", schema: { type: "string" } }
      ],
      responses: {
        200: {
          description: "Cobertura eliminada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: CoberturaPracticaSchema }
              }
            }
          }
        },
        404: { description: "Plan, práctica o cobertura no encontrada" }
      }
    }
  },

  "/planes/{id}/coberturas-especialidad": {
    get: {
      tags: ["Planes"],
      summary: "Lista las coberturas de especialidades de un plan",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del plan", schema: { type: "string" } }
      ],
      responses: {
        200: {
          description: "Listado de coberturas de especialidades",
          content: {
            "application/json": {
              schema: { type: "array", items: CoberturaEspecialidadSchema }
            }
          }
        },
        404: { description: "Plan no encontrado" }
      }
    },

    post: {
      tags: ["Planes"],
      summary: "Agrega una cobertura de especialidad al plan",
      description: "El campo porcentajeCobertura es requerido cuando el nivel es PARCIAL.",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del plan", schema: { type: "string" } }
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                especialidadId: { type: "string" },
                nivel: { type: "string", enum: NIVEL_COBERTURA },
                porcentajeCobertura: { type: "number", minimum: 0, maximum: 100 }
              },
              required: ["especialidadId", "nivel"]
            },
            example: { especialidadId: "507f1f77bcf86cd799439012", nivel: "TOTAL" }
          }
        }
      },
      responses: {
        201: {
          description: "Cobertura agregada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: PlanSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Plan o especialidad no encontrada" },
        409: { description: "La cobertura ya existe para esa especialidad" }
      }
    }
  },

  "/planes/{id}/coberturas-especialidad/{especialidadId}": {
    put: {
      tags: ["Planes"],
      summary: "Actualiza una cobertura de especialidad",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del plan", schema: { type: "string" } },
        { name: "especialidadId", in: "path", required: true, description: "ID de la especialidad", schema: { type: "string" } }
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                nivel: { type: "string", enum: NIVEL_COBERTURA },
                porcentajeCobertura: { type: "number", minimum: 0, maximum: 100 }
              }
            },
            example: { nivel: "PARCIAL", porcentajeCobertura: 80 }
          }
        }
      },
      responses: {
        200: {
          description: "Cobertura actualizada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: CoberturaEspecialidadSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Plan, especialidad o cobertura no encontrada" }
      }
    },

    delete: {
      tags: ["Planes"],
      summary: "Elimina una cobertura de especialidad",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del plan", schema: { type: "string" } },
        { name: "especialidadId", in: "path", required: true, description: "ID de la especialidad", schema: { type: "string" } }
      ],
      responses: {
        200: {
          description: "Cobertura eliminada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: CoberturaEspecialidadSchema }
              }
            }
          }
        },
        404: { description: "Plan, especialidad o cobertura no encontrada" }
      }
    }
  }
};
