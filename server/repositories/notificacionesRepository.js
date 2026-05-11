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
                const hoy = new Date();
                resolve(this.notificaciones.filter(
                    notificacion => String(notificacion.toJSON().destinatario) === String(usuarioId)
                        && (notificacion.toJSON().diaVisible === null || new Date(notificacion.toJSON().diaVisible) <= hoy)
                ));
            });
        });
    }

    obtenerNuevasPorUsuarioId(usuarioId) {
        return new Promise((resolve) => {
            asincronico(() => {
                const hoy = new Date();
                resolve(this.notificaciones.filter(
                    notificacion => String(notificacion.toJSON().destinatario) === String(usuarioId)
                        && !notificacion.toJSON().leida
                        && (notificacion.toJSON().diaVisible === null || new Date(notificacion.toJSON().diaVisible) <= hoy)
                ));
            });
        });
    }

    obtenerLeidasPorUsuarioId(usuarioId) {
        return new Promise((resolve) => {
            asincronico(() => {
                const hoy = new Date();
                resolve(this.notificaciones.filter(
                    notificacion => String(notificacion.toJSON().destinatario) === String(usuarioId)
                        && Boolean(notificacion.toJSON().leida)
                        && (notificacion.toJSON().diaVisible === null || new Date(notificacion.toJSON().diaVisible) <= hoy)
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

    buscarPorTurnoId(turnoId) {
        return this.notificaciones.filter(n => String(n.toJSON().turnoId) === String(turnoId));
    }

    eliminarPorId(notificacionId) {
        const idx = this.notificaciones.findIndex(n => String(n.id) === String(notificacionId));
        if (idx === -1) return null;
        const [removed] = this.notificaciones.splice(idx, 1);
        return removed;
    }

    eliminarPorTurnoId(turnoId) {
        const eliminadas = [];
        for (let i = this.notificaciones.length - 1; i >= 0; i--) {
            if (String(this.notificaciones[i].toJSON().turnoId) === String(turnoId)) {
                eliminadas.push(this.notificaciones.splice(i, 1)[0]);
            }
        }
        return eliminadas;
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