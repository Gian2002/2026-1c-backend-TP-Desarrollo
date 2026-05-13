import healthcheckPaths from "./healthcheckPaths.js";
import pacientePaths from "./pacientePaths.js";
import medicoPaths from "./medicoPaths.js";
import especialidadPaths from "./especialidadPaths.js";
import practicasPaths from "./practicasPaths.js";
import sedePaths from "./sedePaths.js";
import obraSocialPaths from "./obraSocialPaths.js";
import planPaths from "./planPaths.js";
import turnoPaths from "./turnoPaths.js";
import usuarioPaths from "./usuarioPaths.js";
import notificacionesPaths from "./notificacionesPaths.js";

export default {
  openapi: "3.0.0",

  info: {
    title: "API Sweet Medical",
    version: "1.0.0",
    description: "API REST para la gestión de turnos médicos, profesionales, pacientes, obras sociales y cobertura de prestaciones."
  },

  servers: [
    {
      url: "http://localhost:8080",
      description: "Servidor de desarrollo local"
    }
  ],

  tags: [
    { name: "Healthcheck", description: "Verificación del estado del servicio" },
    { name: "Usuarios", description: "Gestión de cuentas de usuario" },
    { name: "Pacientes", description: "Operaciones sobre pacientes" },
    { name: "Médicos", description: "Operaciones sobre médicos, sus especialidades, prácticas y disponibilidades" },
    { name: "Especialidades", description: "Operaciones sobre especialidades médicas" },
    { name: "Prácticas", description: "Operaciones sobre prácticas médicas" },
    { name: "Sedes", description: "Operaciones sobre las sedes de atención" },
    { name: "Obras Sociales", description: "Operaciones sobre obras sociales y sus planes" },
    { name: "Planes", description: "Operaciones sobre planes de cobertura (incluye coberturas por especialidad y por práctica)" },
    { name: "Turnos", description: "Reserva, búsqueda, cancelación, reprogramación y realización de turnos" },
    { name: "Notificaciones", description: "Notificaciones del ciclo de vida de los turnos para los usuarios" }
  ],

  paths: {
    ...healthcheckPaths,
    ...usuarioPaths,
    ...pacientePaths,
    ...medicoPaths,
    ...especialidadPaths,
    ...practicasPaths,
    ...sedePaths,
    ...obraSocialPaths,
    ...planPaths,
    ...turnoPaths,
    ...notificacionesPaths
  }
};
