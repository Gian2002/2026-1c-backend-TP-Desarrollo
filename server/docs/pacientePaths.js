const ESTADO_TURNO = [
  "DISPONIBLE",
  "RESERVADO",
  "CONFIRMADO",
  "CANCELADO",
  "REALIZADO"
];

const UsuarioRefSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombreUsuario: { type: "string", example: "juan.perez" }
  }
};

const ObraSocialRefSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombre: { type: "string", example: "OSDE" }
  }
};

const PlanRefSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombre: { type: "string", example: "Plan 210" }
  }
};

const PacienteSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    usuario: UsuarioRefSchema,
    nombre: { type: "string", example: "Juan Pérez" },
    dni: { type: "string", example: "30123456" },
    fechaNacimiento: { type: "string", format: "date-time", description: "Fecha de nacimiento en UTC (ISO 8601 con sufijo Z). Se acepta la medianoche UTC del día correspondiente.", example: "1990-04-15T00:00:00.000Z" },
    obraSocial: { ...ObraSocialRefSchema, nullable: true },
    plan: { ...PlanRefSchema, nullable: true }
  }
};

const TurnoSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    medico: {
      type: "object",
      properties: {
        id: { type: "string" },
        nombre: { type: "string" }
      }
    },
    paciente: {
      type: "object",
      properties: {
        id: { type: "string" },
        nombre: { type: "string" }
      }
    },
    fechaHora: { type: "string", format: "date-time", description: "Fecha y hora del turno en UTC (ISO 8601 con sufijo Z)." },
    estado: { type: "string", enum: ESTADO_TURNO },
    costo: { type: "number" }
  }
};

const PacienteIdParam = {
  name: "id",
  in: "path",
  required: true,
  description: "ID del paciente",
  schema: { type: "string" }
};

export default {
  "/pacientes": {
    get: {
      tags: ["Pacientes"],
      summary: "Obtiene todos los pacientes",
      description: "Retorna la lista completa de pacientes registrados.",
      responses: {
        200: {
          description: "Lista de pacientes obtenida correctamente",
          content: {
            "application/json": {
              schema: { type: "array", items: PacienteSchema }
            }
          }
        }
      }
    },

    post: {
      tags: ["Pacientes"],
      summary: "Crea un paciente",
      description: "Registra un nuevo paciente. La obra social y el plan son opcionales (un paciente puede no tener cobertura).",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                usuarioId: { type: "string" },
                nombre: { type: "string" },
                dni: { type: "string" },
                fechaNacimiento: { type: "string", format: "date-time", description: "Fecha de nacimiento en UTC (ISO 8601 con sufijo Z)." },
                obraSocialId: { type: "string", nullable: true },
                planId: { type: "string", nullable: true }
              },
              required: ["usuarioId", "nombre", "dni", "fechaNacimiento"]
            },
            example: {
              usuarioId: "507f1f77bcf86cd799439011",
              nombre: "Juan Pérez",
              dni: "30123456",
              fechaNacimiento: "1990-04-15T00:00:00.000Z",
              obraSocialId: "507f1f77bcf86cd799439011",
              planId: "507f1f77bcf86cd799439011"
            }
          }
        }
      },
      responses: {
        201: {
          description: "Paciente creado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: PacienteSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Usuario, obra social o plan no encontrado" },
        409: { description: "Ya existe un paciente con ese DNI" }
      }
    }
  },

  "/pacientes/{id}": {
    get: {
      tags: ["Pacientes"],
      summary: "Obtiene un paciente por ID",
      parameters: [PacienteIdParam],
      responses: {
        200: {
          description: "Paciente encontrado",
          content: { "application/json": { schema: PacienteSchema } }
        },
        404: { description: "Paciente no encontrado" }
      }
    },

    put: {
      tags: ["Pacientes"],
      summary: "Actualiza un paciente",
      parameters: [PacienteIdParam],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                usuarioId: { type: "string" },
                nombre: { type: "string" },
                dni: { type: "string" },
                fechaNacimiento: { type: "string", format: "date-time", description: "Fecha de nacimiento en UTC (ISO 8601 con sufijo Z)." },
                obraSocialId: { type: "string", nullable: true },
                planId: { type: "string", nullable: true }
              }
            },
            example: {
              nombre: "Juan P. Pérez",
              obraSocialId: "507f1f77bcf86cd799439012",
              planId: "507f1f77bcf86cd799439015"
            }
          }
        }
      },
      responses: {
        200: {
          description: "Paciente actualizado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: PacienteSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Paciente, obra social o plan no encontrado" }
      }
    },

    delete: {
      tags: ["Pacientes"],
      summary: "Elimina un paciente",
      parameters: [PacienteIdParam],
      responses: {
        200: {
          description: "Paciente eliminado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: PacienteSchema }
              }
            }
          }
        },
        404: { description: "Paciente no encontrado" }
      }
    }
  },

  "/pacientes/{id}/turnos": {
    get: {
      tags: ["Pacientes"],
      summary: "Obtiene los turnos del paciente",
      description: "Lista los turnos asociados al paciente. El parámetro `id` del path es el `Usuario._id` del paciente (no el `Paciente._id`). Puede filtrarse por estado.",
      parameters: [
        PacienteIdParam,
        description: "ID del usuario del paciente"}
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
        404: { description: "Paciente no encontrado" }
      }
    }
  }
};
