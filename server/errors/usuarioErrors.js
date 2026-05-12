import AppError from './appErrors.js';

class UsuarioError extends AppError {
    constructor(status, message) {
        super(status, message);
    }
}

class ErrorUsuarioNoEncontrado extends UsuarioError {
    constructor(id) {
        super(404, `Usuario con id ${id} no encontrado`);
    }
}

class ErrorUsuarioYaExiste extends UsuarioError {
    constructor(nombreUsuario) {
        super(409, `Ya existe un usuario con nombre ${nombreUsuario}`);
    }
}

class ErrorUsuarioCamposFaltantes extends UsuarioError {
    constructor(payload = {}) {

        const fields = [
            'nombreUsuario',
            'password'
        ].filter(field => !payload[field]);

        super(
            400,
            `Faltan campos requeridos: ${fields.join(', ')}.`
        );
    }
}

class ErrorPasswordInvalida extends UsuarioError {
    constructor() {
        super(
            400,
            'La contraseña debe tener al menos 8 caracteres, una mayúscula, una minúscula y un número.'
        );
    }
}

export {
    UsuarioError,
    ErrorUsuarioNoEncontrado,
    ErrorUsuarioYaExiste,
    ErrorUsuarioCamposFaltantes,
    ErrorPasswordInvalida
};