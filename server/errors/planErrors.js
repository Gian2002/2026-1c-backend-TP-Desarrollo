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

export class ErrorPorcentajeCoberturaInvalido extends PlanError {
  constructor(porcentaje) {
    super(400, `Porcentaje de cobertura inválido (${porcentaje}). Para nivel PARCIAL debe ser un número entre 0 y 100 exclusivo.`);
  }
}

export default {
  PlanError,
  ErrorPlanNoEncontrado,
  ErrorPlanYaExiste,
  ErrorPlanCamposFaltantes,
  ErrorPorcentajeCoberturaInvalido
};
