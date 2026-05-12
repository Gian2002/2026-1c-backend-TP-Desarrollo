import AppError from './appErrors.js';

class MedicoError extends AppError {
  constructor(status, message) {
    super(status, message);
  }
}

class ErrorMedicoNoEncontrado extends MedicoError {
  constructor(id) {
    super(404, `Medico con código ${id} no encontrado`);
  }
}

class ErrorMedicoYaExiste extends MedicoError {
  constructor(code) {
    super(409, `Ya existe un medico con matricula ${code}`);
  }
}

class ErrorMedicoCamposFaltantes extends MedicoError {
  constructor(payload) {
    const fields = ['nombre', 'matricula'].filter(field => !payload[field]);
    super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
  }
}

class ErrorDisponibilidadCamposFaltantes extends MedicoError {
  constructor(payload) {
    const fields = ['diaSemana', 'horaDesde', 'horaHasta'].filter(field => !payload[field]);
    super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
  }
}

class ErrorDisponibilidadesVacias extends MedicoError {
  constructor() {
    super(400, `Debe enviar al menos una disponibilidad`);
  }
}

class ErrorEspecialidadYaAsignada extends MedicoError {
    constructor(nombre) {
        super(409, `El médico ya tiene esa especialidad`);
    }
}

class ErrorEspecialidadNoAsignadaAlMedico extends MedicoError {
    constructor(nombre) {
        super(404, `El médico no tiene una especialidad con ese id`);
    }
}

class ErrorCamposFaltantesEspecialidades extends MedicoError {
  constructor(payload) {
    const fields = ['nombre'].filter(field => !payload[field]);
    super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
  }
}

class ErrorCamposFaltantesPractica extends MedicoError {
  constructor(payload) {
    const fields = ['codigo'].filter(field => !payload[field]);
    super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
  }
}

class ErrorPracticaYaAsignada extends MedicoError {
    constructor() {
        super(409, `El médico ya tiene esa práctica`);
    }
}

class ErrorPracticaNoAsignadaAlMedico extends MedicoError {
    constructor() {
        super(404, `El médico no tiene una práctica con ese id`);
    }
}

export {
  MedicoError,
  ErrorMedicoNoEncontrado,
  ErrorMedicoYaExiste,
  ErrorMedicoCamposFaltantes,
  ErrorDisponibilidadCamposFaltantes,
  ErrorEspecialidadYaAsignada,
  ErrorCamposFaltantesPractica,
  ErrorCamposFaltantesEspecialidades,
  ErrorEspecialidadNoAsignadaAlMedico,
  ErrorDisponibilidadesVacias,
  ErrorPracticaYaAsignada,
  ErrorPracticaNoAsignadaAlMedico
};