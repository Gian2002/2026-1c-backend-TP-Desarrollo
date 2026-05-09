import pacientePaths from "./pacientePaths.js";
import medicoPaths from "./medicoPaths.js";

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
    }],

  paths: {
    ...pacientePaths,
    ...medicoPaths
  }
}