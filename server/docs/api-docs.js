import pacientePaths from "./pacientePaths.js";
import medicoPaths from "./medicoPaths.js";
import especialidadPaths from "./especialidadPaths.js";
import practicasPaths from "./practicasPaths.js";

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
    {    name: "Especialidades",
      description: "Operaciones sobre especialidades de los médicos"},
    {    name: "Prácticas",
      description: "Operaciones sobre las prácticas de los médicos"}],

  paths: {
    ...pacientePaths,
    ...medicoPaths,
    ...practicasPaths,
    ...especialidadPaths
  }
}