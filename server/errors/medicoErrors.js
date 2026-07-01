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
class ErrorMatriculaInvalida extends MedicoError {
    constructor(issues) {
        const mensaje = issues.map(i => i.message).join(', ');
        super(400, mensaje);
    }
}

class ErrorNombreInvalido extends MedicoError {
    constructor(issues) {
        const mensaje = issues.map(i => i.message).join(', ');
        super(400, mensaje);
    }
}
class ErrorMedicoCamposFaltantes extends MedicoError {
  constructor(payload) {
    const fields = ['nombre', 'matricula', 'usuario'].filter(field => !payload?.[field]);
    super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
  }
}

class ErrorDisponibilidadCamposFaltantes extends MedicoError {
  constructor() {
    super(400, 'Cada disponibilidad debe incluir diaSemana, horaDesde, horaHasta, sedeId y (especialidadId o practicaId).');
  }
}

class ErrorDisponibilidadesVacias extends MedicoError {
  constructor() {
    super(400, 'Debe enviar al menos una disponibilidad');
  }
}

class ErrorDisponibilidadServiciosAmbiguos extends MedicoError {
  constructor() {
    super(400, 'Una disponibilidad no puede indicar especialidad y practica al mismo tiempo.');
  }
}

class ErrorDisponibilidadSedeInvalida extends MedicoError {
  constructor(sedeId) {
    super(422, `El médico no atiende en la sede con id ${sedeId}.`);
  }
}

class ErrorDisponibilidadServicioInvalido extends MedicoError {
  constructor(tipo, id) {
    super(422, `El médico no ofrece la ${tipo} con id ${id}.`);
  }
}

class ErrorDisponibilidadInvalida extends MedicoError {
    constructor(issues) {
        const mensaje = issues.map(i => i.message).join(', ');
        super(400, mensaje);
    }
}

class ErrorEspecialidadYaAsignada extends MedicoError {
  constructor() {
    super(409, 'El médico ya tiene esa especialidad');
  }
}

class ErrorEspecialidadNoAsignadaAlMedico extends MedicoError {
  constructor() {
    super(404, 'El médico no tiene una especialidad con ese id');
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
    super(409, 'El médico ya tiene esa práctica');
  }
}

class ErrorPracticaNoAsignadaAlMedico extends MedicoError {
  constructor() {
    super(404, 'El médico no tiene una práctica con ese id');
  }
}

class ErrorMedicoSinPermiso extends MedicoError {
    constructor() {
        super(403, 'No tenés permiso para realizar esta acción sobre este médico');
    }
}

export {
  MedicoError,
  ErrorMedicoNoEncontrado,
  ErrorMedicoYaExiste,
  ErrorMatriculaInvalida,
  ErrorNombreInvalido,
  ErrorMedicoCamposFaltantes,
  ErrorDisponibilidadCamposFaltantes,
  ErrorDisponibilidadesVacias,
  ErrorDisponibilidadServiciosAmbiguos,
  ErrorDisponibilidadSedeInvalida,
  ErrorDisponibilidadServicioInvalido,
  ErrorDisponibilidadInvalida,
  ErrorEspecialidadYaAsignada,
  ErrorEspecialidadNoAsignadaAlMedico,
  ErrorCamposFaltantesEspecialidades,
  ErrorCamposFaltantesPractica,
  ErrorPracticaYaAsignada,
  ErrorPracticaNoAsignadaAlMedico,
  ErrorMedicoSinPermiso
};
