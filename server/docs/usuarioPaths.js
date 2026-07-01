const UsuarioSchema = {
  type: "object",
  description: "Forma de respuesta (usuarioDTO). Nunca incluye el password.",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombreUsuario: { type: "string", example: "juan.perez" },
    email: { type: "string", example: "juan.perez@sweetmedical.com" }
  }
};

const UsuarioRefSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    nombreUsuario: { type: "string", example: "juan.perez" }
  }
};

const NotificacionSchema = {
  type: "object",
  properties: {
    id: { type: "string", example: "507f1f77bcf86cd799439011" },
    destinatario: UsuarioRefSchema,
    remitente: UsuarioRefSchema,
    mensaje: { type: "string", example: "Su turno fue confirmado" },
    fechaHoraCreacion: { type: "string", format: "date-time", description: "Momento de creación en UTC (ISO 8601 con sufijo Z)." },
    fechaHoraLeida: { type: "string", format: "date-time", nullable: true, description: "Momento en que el usuario marcó la notificación como leída, en UTC." },
    leida: { type: "boolean", example: false },
    diaVisible: { type: "string", format: "date-time", nullable: true, description: "A partir de este instante (UTC) la notificación se muestra al destinatario. Para recordatorios de turno, se setea 1 día UTC antes de la hora del turno." },
    turnoId: { type: "string", nullable: true, example: "507f1f77bcf86cd799439011" }
  }
};

export default {
    "/usuarios/login": {
    post: {
      tags: ["Usuarios"],
      summary: "Inicia sesión",
      description: "Valida email y password. Si las credenciales son correctas, devuelve un JWT.",
      security: [], // importante: el login NO requiere token
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                email: {
                  type: "string",
                  example: "paciente@sweetmedical.com"
                },
                password: {
                  type: "string",
                  example: "1234"
                }
              },
              required: ["email", "password"]
            },
            example: {
              email: "paciente@sweetmedical.com",
              password: "1234"
            }
          }
        }
      },
      responses: {
        200: {
          description: "Login exitoso",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  token: {
                    type: "string",
                    example: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
                  }
                }
              },
              example: {
                token: "eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9..."
              }
            }
          }
        },
        401: {
          description: "Credenciales inválidas"
        }
      }
    }
  },

  
  "/usuarios": {
    get: {
      tags: ["Usuarios"],
      summary: "Obtiene todos los usuarios",
      description: "Retorna la lista completa de usuarios registrados.",
      responses: {
        200: {
          description: "Lista de usuarios obtenida correctamente",
          content: {
            "application/json": {
              schema: { type: "array", items: UsuarioSchema }
            }
          }
        }
      }
    },

    post: {
      tags: ["Usuarios"],
      summary: "Crea un usuario",
      description: "Registra una cuenta. **Endpoint público** (no requiere token): es el primer paso del alta de un médico o paciente. El `rol` es opcional; solo se admite `paciente` o `medico` (por defecto `paciente`). Intentar registrarse como `admin` u otro valor devuelve `403`.",
      security: [],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                nombreUsuario: { type: "string" },
                password: { type: "string", description: "Se valida con passwordSchema." },
                email: { type: "string" },
                rol: { type: "string", enum: ["paciente", "medico"], default: "paciente", description: "Rol auto-asignable. `admin` NO se permite por esta vía." }
              },
              required: ["nombreUsuario", "password", "email"]
            },
            example: {
              nombreUsuario: "juan.perez",
              password: "Secret123",
              email: "juan.perez@sweetmedical.com",
              rol: "paciente"
            }
          }
        }
      },
      responses: {
        201: {
          description: "Usuario creado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: UsuarioSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos (faltan campos o password no cumple el formato)" },
        403: { description: "Rol no permitido para auto-registro (p. ej. admin)" },
        409: { description: "Ya existe un usuario con ese nombreUsuario o email" }
      }
    }
  },

  "/usuarios/{id}": {
    get: {
      tags: ["Usuarios"],
      summary: "Obtiene un usuario por ID",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del usuario", schema: { type: "string" } }
      ],
      responses: {
        200: {
          description: "Usuario encontrado",
          content: { "application/json": { schema: UsuarioSchema } }
        },
        404: { description: "Usuario no encontrado" }
      }
    },

    put: {
      tags: ["Usuarios"],
      summary: "Actualiza un usuario",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del usuario", schema: { type: "string" } }
      ],
      requestBody: {
        required: true,
        content: {
          "application/json": {
            schema: {
              type: "object",
              properties: {
                nombreUsuario: { type: "string" },
                password: { type: "string" }
              }
            },
            example: { nombreUsuario: "juan.perez", password: "newSecret456" }
          }
        }
      },
      responses: {
        200: {
          description: "Usuario actualizado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: UsuarioSchema }
              }
            }
          }
        },
        400: { description: "Datos inválidos" },
        404: { description: "Usuario no encontrado" }
      }
    },

    delete: {
      tags: ["Usuarios"],
      summary: "Elimina un usuario",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del usuario", schema: { type: "string" } }
      ],
      responses: {
        200: {
          description: "Usuario eliminado correctamente",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: UsuarioSchema }
              }
            }
          }
        },
        404: { description: "Usuario no encontrado" }
      }
    }
  },

  "/usuarios/{id}/perfil": {
    get: {
      tags: ["Usuarios"],
      summary: "Obtiene el perfil (médico o paciente) asociado a un usuario",
      description: "Devuelve el perfil de dominio vinculado a la cuenta. Se debe indicar el `rol` por query para saber en qué colección buscar.",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del usuario", schema: { type: "string" } },
        { name: "rol", in: "query", required: true, description: "Tipo de perfil a resolver", schema: { type: "string", enum: ["medico", "paciente"] } }
      ],
      responses: {
        200: {
          description: "Perfil encontrado",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: {
                  usuarioId: { type: "string", example: "507f1f77bcf86cd799439011" },
                  perfilId: { type: "string", example: "507f1f77bcf86cd799439022" },
                  perfil: {
                    type: "object",
                    properties: {
                      id: { type: "string", example: "507f1f77bcf86cd799439022" },
                      nombre: { type: "string", example: "Juan Pérez" }
                    }
                  }
                }
              }
            }
          }
        },
        400: { description: "El rol debe ser medico o paciente" },
        404: { description: "Usuario no encontrado o sin perfil asociado" }
      }
    }
  },

  "/usuarios/{id}/notificaciones": {
    get: {
      tags: ["Notificaciones"],
      summary: "Obtiene todas las notificaciones del usuario",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del usuario", schema: { type: "string" } }
      ],
      responses: {
        200: {
          description: "Listado de notificaciones",
          content: {
            "application/json": {
              schema: { type: "array", items: NotificacionSchema }
            }
          }
        },
        404: { description: "Usuario no encontrado" }
      }
    }
  },

  "/usuarios/{id}/notificacionesNuevas": {
    get: {
      tags: ["Notificaciones"],
      summary: "Obtiene las notificaciones no leídas del usuario",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del usuario", schema: { type: "string" } }
      ],
      responses: {
        200: {
          description: "Listado de notificaciones no leídas",
          content: {
            "application/json": {
              schema: { type: "array", items: NotificacionSchema }
            }
          }
        },
        404: { description: "Usuario no encontrado" }
      }
    }
  },

  "/usuarios/{id}/notificacionesLeidas": {
    get: {
      tags: ["Notificaciones"],
      summary: "Obtiene las notificaciones leídas del usuario",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del usuario", schema: { type: "string" } }
      ],
      responses: {
        200: {
          description: "Listado de notificaciones leídas",
          content: {
            "application/json": {
              schema: { type: "array", items: NotificacionSchema }
            }
          }
        },
        404: { description: "Usuario no encontrado" }
      }
    }
  },

  "/usuarios/{id}/notificacionesNuevas/{notificacionId}": {
    put: {
      tags: ["Notificaciones"],
      summary: "Marca una notificación como leída",
      parameters: [
        { name: "id", in: "path", required: true, description: "ID del usuario", schema: { type: "string" } },
        { name: "notificacionId", in: "path", required: true, description: "ID de la notificación", schema: { type: "string" } }
      ],
      responses: {
        200: {
          description: "Notificación marcada como leída",
          content: {
            "application/json": {
              schema: {
                type: "object",
                properties: { message: { type: "string" }, data: NotificacionSchema }
              }
            }
          }
        },
        404: { description: "Usuario o notificación no encontrada" }
      }
    }
  }
};
