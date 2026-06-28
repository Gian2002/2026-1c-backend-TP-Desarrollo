const ESTADO_TURNO = [
  "DISPONIBLE",
  "RESERVADO",
  "CONFIRMADO",
  "CANCELADO",
  "REALIZADO"
];

const ReferenciaSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombre: { type: "string", example: "Cardiología" }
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

const CambioEstadoTurnoSchema = {
  type: "object",
  properties: {
    fechaHoraIngreso: { type: "string", format: "date-time", description: "Momento del cambio de estado en UTC (ISO 8601 con sufijo Z)." },
    estado: { type: "string", enum: ESTADO_TURNO },
    turno: {
      type: "object",
      properties: { id: { type: "string" } }
    },
    usuario: {
      type: "object",
      properties: {
        id: { type: "string" },
        nombreUsuario: { type: "string" }
      }
    },
    motivo: { type: "string", nullable: true }
  }
};

const TurnoSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    medico: ReferenciaSchema,
    paciente: ReferenciaSchema,
    fechaHora: { type: "string", format: "date-time", description: "Fecha y hora del turno en UTC (ISO 8601 con sufijo Z).", example: "2026-06-12T14:30:00.000Z" },
    practica: { ...ReferenciaSchema, nullable: true },
    especialidad: { ...ReferenciaSchema, nullable: true },
    estado: { type: "string", enum: ESTADO_TURNO, example: "RESERVADO" },
    sede: SedeRefSchema,
    costo: { type: "number", example: 15000 },
    historialEstados: {
      type: "array",
      items: CambioEstadoTurnoSchema
    }
  }
};

const TurnoDisponibleSchema = {
  type: "object",
  description: "Slot de turno disponible para reservar",
  properties: {
    medicoId: { type: "string", example: "507f1f77bcf86cd799439011" },
    medicoNombre: { type: "string", example: "Dr. House" },
    sede: SedeRefSchema,
    especialidad: { ...ReferenciaSchema, nullable: true, description: "Presente si el slot es por especialidad" },
    practica: { ...ReferenciaSchema, nullable: true, description: "Presente si el slot es por práctica" },
    fechaHora: { type: "string", format: "date-time", description: "Inicio del slot en UTC (ISO 8601 con sufijo Z)." },
    duracionMins: { type: "integer", example: 30 },
    costoBase: { type: "number", example: 5000 },
    nivelCobertura: { type: "string", example: "PARCIAL" },
    porcentajeCobertura: { type: "number", example: 50 },
    costoFinal: { type: "number", example: 2500 }
  }
};

export default {
  "/turnos": {
    get: {
      tags: ["Turnos"],
      summary: "Obtiene todos los turnos",
      description: "Retorna la lista completa de turnos del sistema.",
      responses: {
        200: {
          description: "Lista de turnos obtenida correctamente",
          content: {
            "application/json": {
              schema: { type: "array", items: TurnoSchema }
            }
          }
        }
      }
    },

    post: {
      tags: ["Turnos"],
      summary: "Crea un turno",
      description: "Reserva un nuevo turno. Debe especificarse exactamente uno entre especialidadId o practicaId.",
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                pacienteId: { type: "string" },
                medicoId: { type: "string" },
                fechaHora: { type: "string", format: "date-time", description: "Fecha y hora del turno en UTC (ISO 8601 con sufijo Z). Debe coincidir exactamente con un slot devuelto por `/turnos/disponibles`." },
                sedeId: { type: "string" },
                especialidadId: { type: "string", nullable: true },
                practicaId: { type: "string", nullable: true }
              },
              required: ["pacienteId", "medicoId", "fechaHora", "sedeId"]
            },
            example: {
              pacienteId: "507f1f77bcf86cd799439011",
              medicoId: "507f1f77bcf86cd799439011",
              fechaHora: "2026-06-12T14:30:00.000Z",
              sedeId: "507f1f77bcf86cd799439011",
              especialidadId: "507f1f77bcf86cd799439011"
            }
          }
        }
      },
      responses: {
        201: {
          description: "Turno creado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: TurnoSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos (incluye especialidad/práctica no XOR, médico no disponible, fuera de disponibilidad)" },
        404: { description: "Paciente, médico, sede, especialidad o práctica no encontrada" },
        409: { description: "El médico ya tiene un turno reservado en ese horario" }
      }
    }
  },

  "/turnos/disponibles": {
    get: {
      tags: ["Turnos"],
      summary: "Busca turnos disponibles",
      description: "Devuelve los slots disponibles para reservar aplicando filtros. El campo pacienteId es obligatorio para que el sistema considere la cobertura de su plan.",
      parameters: [
        {
          name: "pacienteId",
          in: "query",
          required: true,
          description: "ID del paciente que busca turno (necesario para calcular cobertura)",
          schema: { type: "string" }
        },
        {
          name: "medicoId",
          in: "query",
          required: false,
          description: "Filtrar por médico",
          schema: { type: "string" }
        },
        {
          name: "especialidadId",
          in: "query",
          required: false,
          description: "Filtrar por especialidad",
          schema: { type: "string" }
        },
        {
          name: "practicaId",
          in: "query",
          required: false,
          description: "Filtrar por práctica",
          schema: { type: "string" }
        },
        {
          name: "sedeId",
          in: "query",
          required: false,
          description: "Filtrar por sede",
          schema: { type: "string" }
        },
        {
          name: "fechaDesde",
          in: "query",
          required: false,
          description: "Fecha y hora desde la cual buscar (UTC). Acepta ISO 8601 con sufijo Z (ej. `2026-06-12T00:00:00.000Z`) o sólo fecha `YYYY-MM-DD`, que se interpreta como `T00:00:00Z`.",
          schema: { type: "string", format: "date-time" }
        },
        {
          name: "fechaHasta",
          in: "query",
          required: false,
          description: "Fecha y hora límite (UTC). Mismo formato que `fechaDesde`.",
          schema: { type: "string", format: "date-time" }
        },
        {
          name: "ordenarPor",
          in: "query",
          required: false,
          description: "Campo por el cual ordenar los resultados.",
          schema: { type: "string", enum: ["fecha", "costo"], default: "fecha" }
        },
        {
          name: "direccion",
          in: "query",
          required: false,
          description: "Dirección de ordenamiento.",
          schema: { type: "string", enum: ["asc", "desc"], default: "asc" }
        },
        {
          name: "page",
          in: "query",
          required: false,
          description: "Número de página (empieza en 1).",
          schema: { type: "integer", minimum: 1, default: 1, example: 1 }
        },
        {
          name: "pageSize",
          in: "query",
          required: false,
          description: "Cantidad de resultados por página (máximo 100).",
          schema: { type: "integer", minimum: 1, maximum: 100, default: 20, example: 20 }
        }
      ],
      responses: {
        200: {
          description: "Listado paginado de turnos disponibles",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  resultados: { type: "array", items: TurnoDisponibleSchema },
                  paginacion: {
                    type: "object",
                    properties: {
                      page: { type: "integer", example: 1 },
                      pageSize: { type: "integer", example: 20 },
                      totalResultados: { type: "integer", example: 47 },
                      totalPaginas: { type: "integer", example: 3 }
                    }
                  }
                }
              }
            }
          }
        },
        400: { description: "Parámetros inválidos (pacienteId faltante, ordenarPor/direccion inválido, rango de fechas inválido o paginación inválida)" },
        404: { description: "Paciente no encontrado" }
      }
    }
  },

  "/turnos/{id}": {
    get: {
      tags: ["Turnos"],
      summary: "Obtiene un turno por ID",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del turno", schema: { type: "string" } }
      ],
      responses: {
        200: {
          description: "Turno encontrado",
          content: { "application/json": { schema: TurnoSchema } }
        },
        404: { description: "Turno no encontrado" }
      }
    },

    put: {
      tags: ["Turnos"],
      summary: "Actualiza un turno",
      description: "Actualiza los campos de un turno existente. Todos los campos son opcionales. **NO** permite cambiar el `estado`: para eso usar los endpoints específicos `/aceptar`, `/cancelar`, `/reprogramar` o `/realizar`.",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del turno", schema: { type: "string" } }
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                medico: { type: "string", description: "ID del médico" },
                paciente: { type: "string", description: "ID del paciente" },
                fechaHora: { type: "string", format: "date-time", description: "Fecha y hora del turno en UTC (ISO 8601 con sufijo Z)." },
                practica: { type: "string", description: "ID de la práctica" },
                especialidad: { type: "string", description: "ID de la especialidad" },
                sede: { type: "string", description: "ID de la sede" },
                costo: { type: "number" }
              }
            },
            example: {
              fechaHora: "2026-06-12T15:00:00.000Z"
            }
          }
        }
      },
      responses: {
        200: {
          description: "Turno actualizado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: TurnoSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos o intento de modificar `estado` (usar endpoints específicos)" },
        404: { description: "Turno no encontrado" }
      }
    },

    delete: {
      tags: ["Turnos"],
      summary: "Elimina un turno",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del turno", schema: { type: "string" } }
      ],
      responses: {
        200: {
          description: "Turno eliminado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: TurnoSchema }
              }
            }
          }
        },
        404: { description: "Turno no encontrado" }
      }
    }
  },

  "/turnos/{id}/cancelar": {
    patch: {
      tags: ["Turnos"],
      summary: "Cancela un turno",
      description: "Cambia el estado del turno a CANCELADO, registra un cambio de estado en el historial y notifica a la contraparte. Requiere al menos 1 hora de anticipación.",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del turno", schema: { type: "string" } }
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                usuarioId: { type: "string", description: "ID del Usuario (Usuario._id) que realiza la cancelación. Debe coincidir con el usuario asociado al paciente o al médico del turno. No es el _id del Paciente ni del Medico, sino el del Usuario vinculado." },
                motivo: { type: "string", description: "Motivo opcional de la cancelación" }
              },
              required: ["usuarioId"]
            },
            example: { usuarioId: "507f1f77bcf86cd799439011", motivo: "El paciente no puede asistir" }
          }
        }
      },
      responses: {
        200: {
          description: "Turno cancelado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: TurnoSchema }
              }
            }
          }
        },
        400: { description: "Falta `usuarioId`" },
        403: { description: "El usuarioId no corresponde al paciente ni al médico del turno" },
        404: { description: "Turno no encontrado" },
        422: { description: "Cancelación inválida (menos de 1 hora de anticipación) o estado no cancelable" }
      }
    }
  },

  "/turnos/{id}/reprogramar": {
    patch: {
      tags: ["Turnos"],
      summary: "Reprograma un turno",
      description: "Cambia la fecha y hora del turno, registra el cambio en el historial y notifica a la contraparte. La nueva fecha debe coincidir con un slot disponible del médico. Requiere al menos 1 hora de anticipación.",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del turno", schema: { type: "string" } }
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                usuarioId: { type: "string", description: "ID del Usuario (Usuario._id) que reprograma. Debe coincidir con el usuario asociado al paciente o al médico del turno. No es el _id del Paciente ni del Medico." },
                nuevaFechaHora: { type: "string", format: "date-time", description: "Nueva fecha y hora del turno en UTC (ISO 8601 con sufijo Z). Debe coincidir con un slot disponible." },
                motivo: { type: "string" }
              },
              required: ["usuarioId", "nuevaFechaHora", "motivo"]
            },
            example: {
              usuarioId: "507f1f77bcf86cd799439011",
              nuevaFechaHora: "2026-06-15T10:00:00.000Z",
              motivo: "El médico solicitó el cambio"
            }
          }
        }
      },
      responses: {
        200: {
          description: "Turno reprogramado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: TurnoSchema }
              }
            }
          }
        },
        400: { description: "Faltan campos requeridos" },
        403: { description: "El usuarioId no corresponde al paciente ni al médico del turno" },
        404: { description: "Turno no encontrado" },
        409: { description: "El slot pedido no está disponible" },
        422: { description: "Reprogramación inválida (menos de 1 hora de anticipación)" }
      }
    }
  },

  "/turnos/{id}/aceptar": {
    patch: {
      tags: ["Turnos"],
      summary: "Acepta (confirma) un turno",
      description: "Cambia el estado del turno a CONFIRMADO y dispara la notificación de aceptación al paciente más los recordatorios día previo a ambas partes. Solo el médico del turno puede aceptar.",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del turno", schema: { type: "string" } }
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                usuarioId: { type: "string", description: "ID del Usuario (Usuario._id) del médico que acepta. Debe coincidir con el `usuario` asociado al `medico` del turno. No es el `_id` del Medico." }
              },
              required: ["usuarioId"]
            },
            example: { usuarioId: "507f1f77bcf86cd799439011" }
          }
        }
      },
      responses: {
        200: {
          description: "Turno aceptado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: TurnoSchema }
              }
            }
          }
        },
        400: { description: "Falta `usuarioId`" },
        403: { description: "El usuarioId no corresponde al médico del turno" },
        404: { description: "Turno no encontrado" },
        422: { description: "El turno no puede aceptarse en su estado actual" }
      }
    }
  },

  "/turnos/{id}/realizar": {
    patch: {
      tags: ["Turnos"],
      summary: "Marca un turno como realizado",
      description: "Cambia el estado del turno a REALIZADO y notifica al paciente. Solo el médico del turno puede marcarlo como realizado. El turno debe haber transcurrido (fechaHora ≤ ahora) y no haber pasado más de 48 hs.",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del turno", schema: { type: "string" } }
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                usuarioId: { type: "string", description: "ID del Usuario (Usuario._id) del médico. Debe coincidir con el `usuario` asociado al `medico` del turno. No es el `_id` del Medico." }
              },
              required: ["usuarioId"]
            },
            example: { usuarioId: "507f1f77bcf86cd799439011" }
          }
        }
      },
      responses: {
        200: {
          description: "Turno marcado como realizado",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: TurnoSchema }
              }
            }
          }
        },
        400: { description: "Falta `usuarioId`" },
        403: { description: "El usuarioId no corresponde al médico del turno" },
        404: { description: "Turno no encontrado" },
        422: { description: "El turno no puede marcarse como realizado: fuera de la ventana de 48 hs o estado no compatible" }
      }
    }
  }
};
