export class AppError extends Error {
    constructor(message) {
        super(message)
        this.timestamp = new Date().toISOString()
    }
}

export class ErrorSolicitudInvalida extends AppError {}

export class ErrorNoEncontrado extends AppError {}

export class ErrorEntidadNoProcesable extends AppError {}

export class ErrorYaExiste extends AppError {}

