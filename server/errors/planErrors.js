const AppError = require("./appErrors");

class PlanError extends AppError {
  constructor(status, message) {
    super(status, message);
  }
}

class ErrorPlanNoEncontrado extends PlanError {
  constructor(id) {
    super(404, `Plan con código ${id} no encontrado`);
  }
}

class ErrorPlanYaExiste extends PlanError {
  constructor(nombre) {
    super(409, `Ya existe un plan con nombre ${nombre}`);
  }
}

class ErrorPlanCamposFaltantes extends PlanError {
  constructor(payload) {
    const fields = ['nombre'].filter(field => !payload[field]);
    super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
  }
}

module.exports = {
  PlanError,
  ErrorPlanNoEncontrado,
  ErrorPlanYaExiste,
  ErrorPlanCamposFaltantes
};