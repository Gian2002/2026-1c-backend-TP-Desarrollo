import pacientePaths from "./pacientePaths.js";
import medicoPaths from "./medicoPaths.js";
import especialidadPaths from "./especialidadPaths.js";

export default {
  openapi: "3.0.0",

  info: {
    title: "API Clinica",
    version: "1.0.0"
  },

   tags: [
    {
      name: "Pacientes",
      description: "Operaciones sobre pacientes"
    }, 
  {    name: "Especialidaes",
      description: "Operaciones sobre especialidades de los médicos"}],

  paths: {
    ...pacientePaths,
    ...medicoPaths,
    ...especialidadPaths
  }
}