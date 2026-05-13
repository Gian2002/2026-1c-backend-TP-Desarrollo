import AppError from "./appErrors.js";

export class PlanError extends AppError {
  constructor(status, message) {
    super(status, message);
  }
}

export class ErrorPlanNoEncontrado extends PlanError {
  constructor(id) {
    super(404, `Plan con código ${id} no encontrado`);
  }
}

export class ErrorPlanYaExiste extends PlanError {
  constructor(nombre) {
    super(409, `Ya existe un plan con nombre ${nombre}`);
  }
}

export class ErrorPlanCamposFaltantes extends PlanError {
  constructor(payload) {
    const fields = ['nombre'].filter(field => !payload[field]);
    super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
  }
}

export class ErrorPlanInvalido extends PlanError {
  constructor(issues) {
    const mensaje = issues.map(i => i.message).join(', ');
    super(400, mensaje);
  }
}

export default {
  PlanError,
  ErrorPlanNoEncontrado,
  ErrorPlanYaExiste,
  ErrorPlanCamposFaltantes,
  ErrorPlanInvalido
};
