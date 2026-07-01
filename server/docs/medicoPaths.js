const DIA_SEMANA = [
  "DOMINGO",
  "LUNES",
  "MARTES",
  "MIERCOLES",
  "JUEVES",
  "VIERNES",
  "SABADO"
];

const ESTADO_TURNO = [
  "DISPONIBLE",
  "RESERVADO",
  "CONFIRMADO",
  "CANCELADO",
  "REALIZADO"
];

const HORA_PATTERN = "^([01]\\d|2[0-3]):[0-5]\\d$";

const RefSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombre: { type: "string", example: "Cardiología" }
  }
};

const UsuarioRefSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombreUsuario: { type: "string", example: "dr.house" }
  }
};

const SedeRefSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombre: { type: "string", example: "Sede Centro" },
    direccion: { type: "string", example: "Av. Corrientes 1234" }
  }
};

const DisponibilidadHorariaSchema = {
  type: "object",
  description: "Franja horaria de atención del médico. `diaSemana`, `horaDesde` y `horaHasta` se interpretan en UTC.",
  properties: {
    diaSemana: { type: "string", enum: DIA_SEMANA, description: "Día de la semana en UTC." },
    horaDesde: { type: "string", pattern: HORA_PATTERN, description: "Hora de inicio en UTC, formato HH:MM (00:00–23:59).", example: "08:00" },
    horaHasta: { type: "string", pattern: HORA_PATTERN, description: "Hora de fin en UTC, formato HH:MM (00:00–23:59).", example: "12:00" },
    sede: SedeRefSchema,
    especialidad: { ...RefSchema, nullable: true },
    practica: { ...RefSchema, nullable: true }
  }
};

const MedicoSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    usuario: UsuarioRefSchema,
    matricula: { type: "string", example: "MN-12345" },
    nombre: { type: "string", example: "Dr. House" },
    especialidades: { type: "array", items: RefSchema },
    practicas: { type: "array", items: RefSchema },
    sedes: { type: "array", items: SedeRefSchema },
    disponibilidades: { type: "array", items: DisponibilidadHorariaSchema }
  }
};

const PacienteRefSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombre: { type: "string", example: "Juan Pérez" }
  }
};

const TurnoSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    medico: RefSchema,
    paciente: PacienteRefSchema,
    fechaHora: { type: "string", format: "date-time", description: "Fecha y hora del turno en UTC (ISO 8601 con sufijo Z)." },
    practica: { ...RefSchema, nullable: true },
    especialidad: { ...RefSchema, nullable: true },
    estado: { type: "string", enum: ESTADO_TURNO },
    sede: SedeRefSchema,
    costo: { type: "number", example: 15000 }
  }
};

const MedicoIdParam = {
  name: "id",
  in: "path",
  required: true,
  description: "ID del usuario del médico",
  schema: { type: "string" }
};

export default {
  "/medicos": {
    get: {
      tags: ["Médicos"],
      summary: "Obtiene todos los médicos",
      description: "Retorna la lista completa de médicos registrados.",
      responses: {
        200: {
          description: "Lista de médicos obtenida correctamente",
          content: {
            "application/json": {
              schema: { type: "array", items: MedicoSchema }
            }
          }
        }
      }
    },

    post: {
      tags: ["Médicos"],
      summary: "Crea un médico",
      description: "Registra un nuevo médico. Las relaciones (especialidades, prácticas, sedes) se envían como arrays de IDs.",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                usuario: { type: "string", description: "ID de un Usuario existente (creado previamente vía POST /usuarios)." },
                matricula: { type: "string" },
                nombre: { type: "string" },
                especialidades: { type: "array", items: { type: "string", description: "ID de Especialidad" } },
                practicas: { type: "array", items: { type: "string", description: "ID de Práctica" } },
                sedes: { type: "array", items: { type: "string", description: "ID de Sede" } }
              },
              required: ["usuario", "matricula", "nombre"]
            },
            example: {
              usuario: "507f1f77bcf86cd799439011",
              matricula: "MN-12345",
              nombre: "Dr. House",
              especialidades: ["507f1f77bcf86cd799439011"],
              practicas: [],
              sedes: ["507f1f77bcf86cd799439011"]
            }
          }
        }
      },
      responses: {
        201: {
          description: "Médico creado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: MedicoSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Usuario, especialidad, práctica o sede no encontrada" },
        409: { description: "Ya existe un médico con esa matrícula" }
      }
    }
  },

  "/medicos/{id}": {
    get: {
      tags: ["Médicos"],
      summary: "Obtiene un médico por ID",
      parameters: [MedicoIdParam],
      responses: {
        200: {
          description: "Médico encontrado",
          content: { "application/json": { schema: MedicoSchema } }
        },
        404: { description: "Médico no encontrado" }
      }
    },

    put: {
      tags: ["Médicos"],
      summary: "Actualiza un médico",
      description: "Actualiza la información de un médico existente.",
      parameters: [MedicoIdParam],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                usuario: { type: "string", description: "ID de un Usuario existente." },
                matricula: { type: "string" },
                nombre: { type: "string" },
                especialidades: { type: "array", items: { type: "string" } },
                practicas: { type: "array", items: { type: "string" } },
                sedes: { type: "array", items: { type: "string" } }
              }
            },
            example: {
              matricula: "MN-12345",
              nombre: "Dr. Mouse",
              especialidades: ["507f1f77bcf86cd799439011", "507f1f77bcf86cd799439012"]
            }
          }
        }
      },
      responses: {
        200: {
          description: "Médico actualizado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: MedicoSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Médico no encontrado" }
      }
    },

    delete: {
      tags: ["Médicos"],
      summary: "Elimina un médico",
      parameters: [MedicoIdParam],
      responses: {
        200: {
          description: "Médico eliminado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: MedicoSchema }
              }
            }
          }
        },
        404: { description: "Médico no encontrado" }
      }
    }
  },

  "/medicos/{id}/disponibilidades": {
    get: {
      tags: ["Médicos"],
      summary: "Obtiene las disponibilidades horarias del médico",
      parameters: [MedicoIdParam],
      responses: {
        200: {
          description: "Disponibilidades obtenidas correctamente",
          content: {
            "application/json": {
              schema: { type: "array", items: DisponibilidadHorariaSchema }
            }
          }
        },
        404: { description: "Médico no encontrado" }
      }
    },

    post: {
      tags: ["Médicos"],
      summary: "Agrega disponibilidades horarias al médico",
      description: "Cada disponibilidad debe especificar la sede y exactamente una entre especialidadId o practicaId. **`diaSemana`, `horaDesde` y `horaHasta` se interpretan en UTC** — si el médico atiende en un huso distinto, convertir antes de enviar.",
      parameters: [MedicoIdParam],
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
                      diaSemana: { type: "string", enum: DIA_SEMANA, description: "Día de la semana en UTC." },
                      horaDesde: { type: "string", pattern: HORA_PATTERN, description: "Hora de inicio en UTC, formato HH:MM.", example: "08:00" },
                      horaHasta: { type: "string", pattern: HORA_PATTERN, description: "Hora de fin en UTC, formato HH:MM.", example: "12:00" },
                      sedeId: { type: "string" },
                      especialidadId: { type: "string", nullable: true },
                      practicaId: { type: "string", nullable: true }
                    },
                    required: ["diaSemana", "horaDesde", "horaHasta", "sedeId"]
                  }
                }
              },
              required: ["disponibilidades"]
            },
            example: {
              disponibilidades: [
                {
                  diaSemana: "LUNES",
                  horaDesde: "08:00",
                  horaHasta: "12:00",
                  sedeId: "507f1f77bcf86cd799439011",
                  especialidadId: "507f1f77bcf86cd799439011"
                },
                {
                  diaSemana: "MIERCOLES",
                  horaDesde: "14:00",
                  horaHasta: "18:00",
                  sedeId: "507f1f77bcf86cd799439011",
                  practicaId: "507f1f77bcf86cd799439012"
                }
              ]
            }
          }
        }
      },
      responses: {
        201: {
          description: "Disponibilidades agregadas correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: MedicoSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos (solapamiento de horarios, formato hora inválido, etc.)" },
        404: { description: "Médico, sede, especialidad o práctica no encontrada" }
      }
    },

    put: {
      tags: ["Médicos"],
      summary: "Reemplaza todas las disponibilidades del médico",
      description: "Sobrescribe el listado completo de disponibilidades del médico con el array recibido. **`diaSemana`, `horaDesde` y `horaHasta` se interpretan en UTC.**",
      parameters: [MedicoIdParam],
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
                      diaSemana: { type: "string", enum: DIA_SEMANA, description: "Día de la semana en UTC." },
                      horaDesde: { type: "string", pattern: HORA_PATTERN, description: "Hora de inicio en UTC, formato HH:MM." },
                      horaHasta: { type: "string", pattern: HORA_PATTERN, description: "Hora de fin en UTC, formato HH:MM." },
                      sedeId: { type: "string" },
                      especialidadId: { type: "string", nullable: true },
                      practicaId: { type: "string", nullable: true }
                    },
                    required: ["diaSemana", "horaDesde", "horaHasta", "sedeId"]
                  }
                }
              },
              required: ["disponibilidades"]
            }
          }
        }
      },
      responses: {
        200: {
          description: "Disponibilidades actualizadas correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: MedicoSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Médico no encontrado" }
      }
    },

    delete: {
      tags: ["Médicos"],
      summary: "Elimina una disponibilidad horaria específica",
      description: "**`diaSemana`, `horaDesde` y `horaHasta` se interpretan en UTC** y deben coincidir con los valores cargados.",
      parameters: [MedicoIdParam],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                diaSemana: { type: "string", enum: DIA_SEMANA, description: "Día de la semana en UTC." },
                horaDesde: { type: "string", pattern: HORA_PATTERN, description: "Hora de inicio en UTC, formato HH:MM." },
                horaHasta: { type: "string", pattern: HORA_PATTERN, description: "Hora de fin en UTC, formato HH:MM." }
              },
              required: ["diaSemana", "horaDesde", "horaHasta"]
            },
            example: {
              diaSemana: "LUNES",
              horaDesde: "08:00",
              horaHasta: "12:00"
            }
          }
        }
      },
      responses: {
        200: {
          description: "Disponibilidad eliminada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: MedicoSchema }
              }
            }
          }
        },
        404: { description: "Médico o disponibilidad no encontrada" }
      }
    }
  },

  "/medicos/{id}/turnos": {
    get: {
      tags: ["Médicos"],
      summary: "Obtiene los turnos del médico",
      description: "Lista los turnos asociados al médico. El parámetro `id` del path es el `Usuario._id` del médico (no el `Medico._id`). Puede filtrarse por estado.",
      parameters: [
        MedicoIdParam,
        {
          name: "estado",
          in: "query",
          required: false,
          description: "Filtro opcional. Acepta valores del enum (RESERVADO, CONFIRMADO, CANCELADO, REALIZADO, DISPONIBLE) o el alias `futuros` (turnos con fechaHora > ahora y estado != CANCELADO).",
          schema: { type: "string", enum: [...ESTADO_TURNO, "futuros"] }
        }
      ],
      responses: {
        200: {
          description: "Turnos obtenidos correctamente",
          content: {
            "application/json": {
              schema: { type: "array", items: TurnoSchema }
            }
          }
        },
        400: { description: "Filtro de estado inválido" },
        404: { description: "Médico no encontrado" }
      }
    }
  },

  "/medicos/{id}/especialidades": {
    get: {
      tags: ["Médicos"],
      summary: "Obtiene las especialidades del médico",
      parameters: [MedicoIdParam],
      responses: {
        200: {
          description: "Especialidades obtenidas correctamente",
          content: {
            "application/json": {
              schema: { type: "array", items: RefSchema }
            }
          }
        },
        404: { description: "Médico no encontrado" }
      }
    },

    post: {
      tags: ["Médicos"],
      summary: "Agrega una especialidad al médico",
      parameters: [MedicoIdParam],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                especialidadId: { type: "string" }
              },
              required: ["especialidadId"]
            },
            example: { especialidadId: "507f1f77bcf86cd799439011" }
          }
        }
      },
      responses: {
        201: {
          description: "Especialidad agregada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: MedicoSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Médico o especialidad no encontrada" },
        409: { description: "El médico ya tiene esa especialidad" }
      }
    }
  },

  "/medicos/{id}/especialidades/{idEspecialidad}": {
    delete: {
      tags: ["Médicos"],
      summary: "Elimina una especialidad del médico",
      parameters: [
        MedicoIdParam,
        {
          name: "idEspecialidad",
          in: "path",
          required: true,
          description: "ID de la especialidad a remover",
          schema: { type: "string" }
        }
      ],
      responses: {
        200: {
          description: "Especialidad eliminada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: MedicoSchema }
              }
            }
          }
        },
        404: { description: "Médico o especialidad no encontrada" }
      }
    }
  },

  "/medicos/{id}/practicas": {
    get: {
      tags: ["Médicos"],
      summary: "Obtiene las prácticas del médico",
      parameters: [MedicoIdParam],
      responses: {
        200: {
          description: "Prácticas obtenidas correctamente",
          content: {
            "application/json": {
              schema: { type: "array", items: RefSchema }
            }
          }
        },
        404: { description: "Médico no encontrado" }
      }
    },

    post: {
      tags: ["Médicos"],
      summary: "Agrega una práctica al médico",
      parameters: [MedicoIdParam],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                practicaId: { type: "string" }
              },
              required: ["practicaId"]
            },
            example: { practicaId: "507f1f77bcf86cd799439011" }
          }
        }
      },
      responses: {
        201: {
          description: "Práctica agregada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: MedicoSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Médico o práctica no encontrada" },
        409: { description: "El médico ya tiene esa práctica" }
      }
    }
  },

  "/medicos/{id}/practicas/{idPractica}": {
    delete: {
      tags: ["Médicos"],
      summary: "Elimina una práctica del médico",
      parameters: [
        MedicoIdParam,
        {
          name: "idPractica",
          in: "path",
          required: true,
          description: "ID de la práctica a remover",
          schema: { type: "string" }
        }
      ],
      responses: {
        200: {
          description: "Práctica eliminada correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: MedicoSchema }
              }
            }
          }
        },
        404: { description: "Médico o práctica no encontrada" }
      }
    }
  }
};
