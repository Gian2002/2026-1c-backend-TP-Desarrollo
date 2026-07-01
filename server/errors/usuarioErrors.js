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

class ErrorLoginCamposFaltantes extends UsuarioError {
    constructor(payload = {}) {

        const fields = [
            'email',
            'password'
        ].filter(field => !payload[field]);

        super(
            400,
            `Faltan campos requeridos: ${fields.join(', ')}.`
        );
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
    constructor(issues) {
        const mensaje = issues.map(i => i.message).join(', ');
        super(400, mensaje);
    }
}

class ErrorUsuarioSinPermiso extends UsuarioError {
    constructor() {
        super(403, 'No tenés permiso para realizar esta acción sobre este usuario');
    }
}

class ErrorRolInvalido extends UsuarioError {
    constructor(rol) {
        super(403, `No podés registrarte con el rol "${rol}". Roles permitidos: paciente, medico.`);
    }
}

export {
    UsuarioError,
    ErrorUsuarioNoEncontrado,
    ErrorUsuarioYaExiste,
    ErrorUsuarioCamposFaltantes,
    ErrorPasswordInvalida,
    ErrorLoginCamposFaltantes,
    ErrorUsuarioSinPermiso,
    ErrorRolInvalido
};