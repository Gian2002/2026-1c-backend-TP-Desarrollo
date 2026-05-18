import AppError from './appErrors.js';

class SedeError extends AppError {
    constructor(status, message) {
        super(status, message);
    }
}

class ErrorSedeNoEncontrada extends SedeError {
    constructor(id) {
        super(404, `Sede con id ${id} no encontrada`);
    }
}

class ErrorSedeInvalida extends SedeError {
    constructor(issues) {
        const mensaje = issues.map(i => i.message).join(', ');
        super(400, mensaje);
    }
}

class ErrorSedeYaExiste extends SedeError {
    constructor(nombre) {
        super(409, `Ya existe una sede con nombre ${nombre}`);
    }
}

class ErrorSedeCamposFaltantes extends SedeError {
    constructor(payload = {}) {
        const fields = ['nombre', 'direccion'].filter(field => !payload[field]);
        super(400, `Faltan campos requeridos: ${fields.join(', ')}.`);
    }
}

export {
    SedeError,
    ErrorSedeNoEncontrada,
    ErrorSedeYaExiste,
    ErrorSedeCamposFaltantes,
    ErrorSedeInvalida
};
