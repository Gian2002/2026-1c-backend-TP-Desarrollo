import AppError from './appErrors.js';

class NotificacionError extends AppError {
    constructor(status, message) {
        super(status, message);
    }
}

class ErrorNotificacionNoEncontrada extends NotificacionError {
    constructor(notificacionId, usuarioId) {
        super(
            404,
            `No existe la notificacion ${notificacionId} para el usuario ${usuarioId}`
        );
    }
}

export {
    NotificacionError,
    ErrorNotificacionNoEncontrada
};
