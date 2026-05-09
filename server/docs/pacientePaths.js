export default {
  "/pacientes": {
  get: {
    tags: ["Pacientes"],
    summary: "Obtiene pacientes",

    responses: {
      200: {
        description: "OK"
      }
    }
  }
},

  "/pacientes/{id}": {
    get: {
      tags: ["Pacientes"],
      summary: "Obtiene paciente por ID",
      parameters: [
        {
          name: "id",
          in: "path",
          required: true,
          schema: {
            type: "integer"
          }
        }
      ],
      responses: {
        200: {
          description: "Paciente encontrado"
        }
      }
    }
  }
}