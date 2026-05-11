import Notificacion from '../domain/models/Notificacion.js';

class NotificacionRepository {

    constructor() {
        this.notificaciones = [
            new Notificacion('1', '2', 'Tu turno fue confirmado', new Date('2026-05-08T09:00:00Z')),
            new Notificacion('1', '2', 'Recordatorio: turno manana 10:00hs', new Date('2026-05-08T10:00:00Z')),
            new Notificacion('1', '2', 'Tu practica fue validada', new Date('2026-05-08T11:00:00Z'), new Date('2026-05-08T12:00:00Z'), true),
            new Notificacion('2', '1', 'Tu agenda se actualizo', new Date('2026-05-08T11:30:00Z'))
        ];
    }

    obtenerPorUsuarioId(usuarioId) {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.notificaciones.filter(
                    notificacion => String(notificacion.toJSON().destinatario) === String(usuarioId)
                ));
            });
        });
    }

    obtenerNuevasPorUsuarioId(usuarioId) {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.notificaciones.filter(
                    notificacion => String(notificacion.toJSON().destinatario) === String(usuarioId)
                        && !notificacion.toJSON().leida
                ));
            });
        });
    }

    obtenerLeidasPorUsuarioId(usuarioId) {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.notificaciones.filter(
                    notificacion => String(notificacion.toJSON().destinatario) === String(usuarioId)
                        && Boolean(notificacion.toJSON().leida)
                ));
            });
        });
    }

    buscarPorIdYUsuarioId(usuarioId, notificacionId) {
        return new Promise((resolve) => {
            asincronico(() => {
                resolve(this.notificaciones.find(
                    notificacion => String(notificacion.id) === String(notificacionId)
                        && String(notificacion.toJSON().destinatario) === String(usuarioId)
                ) ?? null);
            });
        });
    }

    marcarComoLeida(usuarioId, notificacionId) {
        return new Promise((resolve) => {
            asincronico(() => {
                this.buscarPorIdYUsuarioId(usuarioId, notificacionId)
                    .then(notificacion => {
                        if (!notificacion) {
                            return resolve(null);
                        }

                        notificacion.marcarComoLeida();

                        return resolve(notificacion);
                    });
            });
        });
    }

    static _instance;

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

function asincronico(callback) {
    setTimeout(callback, 500);
}

export default NotificacionRepository;