import FactoryNotificacion from './FactoryNotificacion.js';
import NotificacionRepository from '../../repositories/notificacionesRepository.js';

/*
 * Manager centralizador para crear y persistir notificaciones.
 * Coordina la factory con el repository.
 * Se inyecta en servicios para generar notificaciones sin contaminar lógica de negocio.
 */
class NotificacionesManager {
    static _instance;

    constructor({
        factory = FactoryNotificacion,
        repository = NotificacionRepository.instance()
    } = {}) {
        this.factory = factory;
        this.repository = repository;
    }

    /**
     * Notifica al médico una nueva reserva del paciente.
     * @param {Turno} turno
     * @returns {Promise<Notificacion>}
     */
    notificarReservaTurno(turno) {
        try {
            const notificacion = this.factory.crearNotificacionReservaTurno(turno);
            return this.persistirNotificacion(notificacion);
        } catch (error) {
            console.error('Error al crear notificación de reserva:', error);
            return Promise.resolve(null);
        }
    }

    /**
     * Notifica al paciente la confirmación del turno y genera los recordatorios "día previo"
     * para ambas partes (paciente y médico).
     * @param {Turno} turno
     * @returns {Promise<Notificacion>}
     */
    notificarAceptacionTurno(turno) {
        try {
            const notificacion = this.factory.crearNotificacionAceptacionTurno(turno);
            const aceptacion = this.persistirNotificacion(notificacion);

            try {
                const pacienteUsuarioId = this._idUsuarioDe(turno.paciente);
                const recordatorioPaciente = this.factory.crearNotificacionRecordatorioDiaPrevio(turno, pacienteUsuarioId, false);
                this.persistirNotificacion(recordatorioPaciente);
            } catch (err) {
                console.error('Error creando recordatorio día previo para paciente:', err);
            }

            try {
                const medicoUsuarioId = this._idUsuarioDe(turno.medico);
                const recordatorioMedico = this.factory.crearNotificacionRecordatorioDiaPrevio(turno, medicoUsuarioId, true);
                this.persistirNotificacion(recordatorioMedico);
            } catch (err) {
                console.error('Error creando recordatorio día previo para médico:', err);
            }

            return aceptacion;
        } catch (error) {
            console.error('Error al crear notificación de aceptación:', error);
            return Promise.resolve(null);
        }
    }

    /**
     * Actualiza el recordatorio asociado a un turno cuando cambió la fecha.
     * @param {Turno} turno
     */
    actualizarRecordatorioTurno(turno) {
        try {
            const turnoId = turno?.id ?? turno;
            const medicoUsuarioId = this._idUsuarioDe(turno.medico);

            return Promise.resolve(this.repository.buscarPorTurnoId(turnoId))
                .then(notifs => (notifs ?? []).filter(n => n.diaVisible != null))
                .then(recordatorios => Promise.all(recordatorios.map(r => {
                    const destinatarioId = r.destinatario?._id ?? r.destinatario?.id ?? r.destinatario;
                    const esMedico = String(destinatarioId) === String(medicoUsuarioId);
                    const nuevoRecordatorio = this.factory.crearNotificacionRecordatorioDiaPrevio(turno, destinatarioId, esMedico);
                    const nuevoJSON = nuevoRecordatorio.toJSON();

                    const idActualizable = r._id ?? r.id;
                    return this.repository.crear({
                        destinatario: destinatarioId,
                        remitente: r.remitente?._id ?? r.remitente?.id ?? r.remitente ?? null,
                        mensaje: nuevoJSON.mensaje,
                        diaVisible: nuevoJSON.diaVisible,
                        turno: nuevoJSON.turnoId ?? turnoId,
                    }).then(() => idActualizable ? this.repository.eliminarPorId(idActualizable) : null);
                })))
                .catch(err => {
                    console.error('Error actualizando recordatorio:', err);
                    return null;
                });
        } catch (error) {
            console.error('Error actualizando recordatorio:', error);
            return Promise.resolve(null);
        }
    }

    /**
     * Elimina recordatorios asociados a un turno (ej: al cancelar).
     * @param {string} turnoId
     */
    eliminarRecordatoriosPorTurno(turnoId) {
        try {
            return Promise.resolve(this.repository.eliminarRecordatoriosPorTurnoId(turnoId))
                .catch(err => {
                    console.error('Error eliminando recordatorios por turno:', err);
                    return null;
                });
        } catch (error) {
            console.error('Error eliminando recordatorios por turno:', error);
            return Promise.resolve(null);
        }
    }

    /**
     * Notifica al otro lado del turno cuando uno de los dos lo cancela.
     * El destinatario se deduce comparando `usuarioIdCancelador` contra los Usuarios del turno
     * (mismo patrón que `TurnoService._resolverAutor`).
     * @param {Turno} turno
     * @param {string} usuarioIdCancelador - id del Usuario que canceló
     * @returns {Promise<Notificacion>}
     */
    notificarCancelacionTurno(turno, usuarioIdCancelador) {
        try {
            const notificacion = this.factory.crearNotificacionCancelacionTurno(turno, usuarioIdCancelador);

            try {
                const turnoId = turno?.id ?? turno;
                this.eliminarRecordatoriosPorTurno(turnoId);
            } catch (err) {
                console.error('Error eliminando recordatorios al cancelar turno:', err);
            }

            return this.persistirNotificacion(notificacion);
        } catch (error) {
            console.error('Error al crear notificación de cancelación:', error);
            return Promise.resolve(null);
        }
    }

    /**
     * Notifica al paciente que su turno fue marcado como realizado por el médico.
     * Además elimina los recordatorios asociados al turno (ya no aplican).
     * @param {Turno} turno
     * @returns {Promise<Notificacion>}
     */
    notificarRealizacionTurno(turno) {
        try {
            const notificacion = this.factory.crearNotificacionRealizacionTurno(turno);

            try {
                const turnoId = turno?.id ?? turno;
                this.eliminarRecordatoriosPorTurno(turnoId);
            } catch (err) {
                console.error('Error eliminando recordatorios al realizar turno:', err);
            }

            return this.persistirNotificacion(notificacion);
        } catch (error) {
            console.error('Error al crear notificación de realización:', error);
            return Promise.resolve(null);
        }
    }

    /**
     * Notifica al otro lado del turno cuando uno de los dos lo reprograma.
     * El destinatario se deduce comparando `usuarioIdReprogramador` contra los Usuarios del turno
     * (mismo patrón que `notificarCancelacionTurno`).
     * @param {Turno} turno - turno ya actualizado con la nueva fechaHora
     * @param {string} usuarioIdReprogramador - id del Usuario que reprogramó
     * @param {Date|string} fechaHoraAnterior - fechaHora original del turno antes de reprogramar
     * @returns {Promise<Notificacion>}
     */
    notificarReprogramacionTurno(turno, usuarioIdReprogramador, fechaHoraAnterior) {
        try {
            const notificacion = this.factory.crearNotificacionReprogramacionTurno(
                turno,
                usuarioIdReprogramador,
                fechaHoraAnterior
            );
            return this.persistirNotificacion(notificacion);
        } catch (error) {
            console.error('Error al crear notificación de reprogramación:', error);
            return Promise.resolve(null);
        }
    }

    /**
     * @private
     */
    _idUsuarioDe(entidad) {
        if (entidad === null || entidad === undefined) return entidad;
        if (typeof entidad === 'object') {
            const usuario = entidad.usuario;
            if (usuario !== undefined && usuario !== null) {
                if (typeof usuario === 'object') {
                    return usuario._id ?? usuario.id ?? usuario;
                }
                return usuario;
            }
            return entidad._id ?? entidad.id ?? entidad;
        }
        return entidad;
    }

    /**
     * @private
     * Persiste un objeto Notificacion (instancia del modelo del dominio) usando el repo Mongoose.
     */
    persistirNotificacion(notificacion) {
        if (!notificacion) return Promise.resolve(null);
        const json = typeof notificacion.toJSON === 'function' ? notificacion.toJSON() : notificacion;
        return this.repository.crear({
            destinatario: json.destinatario,
            remitente: json.remitente,
            mensaje: json.mensaje,
            fechaHoraCreacion: json.fechaHoraCreacion,
            fechaHoraLeida: json.fechaHoraLeida,
            leida: json.leida,
            diaVisible: json.diaVisible,
            turnoId: json.turnoId ?? json.turno,
        }).catch(err => {
            console.error('Error persistiendo notificación:', err);
            return null;
        });
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default NotificacionesManager;
