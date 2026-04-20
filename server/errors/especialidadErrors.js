import AppError from './appErrors.js';

class EspecialidadError extends AppError {
    constructor(status, message) {
        super(status, message);
    }
}

class ErrorEspecialidadNoEncontradaId extends EspecialidadError {
    constructor(id) {
        super(404, `Especialidad con id ${id} no encontrada`);
    }
}

class ErrorEspecialidadYaExiste extends EspecialidadError {
    constructor(nombre) {
        super(409, `Ya existe una especialidad con nombre ${nombre}`);
    }
}

class ErrorEspecialidadCamposFaltantes extends EspecialidadError {
    constructor(payload = {}) {
        const fields = ['nombre', 'duracionTurnoEnMins', 'costoConsulta']
            .filter(field => payload[field] == null || payload[field] === '');
        super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
    }
}

export {
    EspecialidadError,
    ErrorEspecialidadNoEncontradaId,
    ErrorEspecialidadYaExiste,
    ErrorEspecialidadCamposFaltantes
};
