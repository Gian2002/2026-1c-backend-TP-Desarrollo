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
     * Notifica al paciente la confirmación del turno y genera el recordatorio "día previo".
     * @param {Turno} turno
     * @returns {Promise<Notificacion>}
     */
    notificarAceptacionTurno(turno) {
        try {
            const notificacion = this.factory.crearNotificacionAceptacionTurno(turno);
            const aceptacion = this.persistirNotificacion(notificacion);

            try {
                const destinatarioUsuarioId = this._idUsuarioDe(turno.paciente);
                const recordatorio = this.factory.crearNotificacionRecordatorioDiaPrevio(turno, destinatarioUsuarioId, false);
                this.persistirNotificacion(recordatorio);
            } catch (err) {
                console.error('Error creando recordatorio día previo:', err);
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
            const recordatorios = this.repository.buscarPorTurnoId(turnoId) || [];

            const medicoUsuarioId = this._idUsuarioDe(turno.medico);

            recordatorios.forEach(r => {
                const destinatarioId = r.toJSON().destinatario;
                const esMedico = String(destinatarioId) === String(medicoUsuarioId);
                const nuevoRecordatorio = this.factory.crearNotificacionRecordatorioDiaPrevio(turno, destinatarioId, esMedico);
                const nuevoJSON = nuevoRecordatorio.toJSON();

                r.actualizar({
                    mensaje: nuevoJSON.mensaje,
                    diaVisible: nuevoJSON.diaVisible,
                    turnoId: nuevoJSON.turnoId
                });
            });

            return Promise.resolve(recordatorios);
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
            const encontrados = this.repository.buscarPorTurnoId(turnoId) || [];
            encontrados.forEach(n => this.repository.eliminarPorId(n.id));
            return Promise.resolve(encontrados);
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

            // Eliminar recordatorios asociados al turno cancelado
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
     * @private
     */
    _idUsuarioDe(entidad) {
        if (entidad === null || entidad === undefined) return entidad;
        if (typeof entidad === 'object') {
            const usuario = entidad.usuario;
            if (usuario !== undefined && usuario !== null) {
                return typeof usuario === 'object' ? (usuario.id ?? usuario) : usuario;
            }
            return entidad.id ?? entidad;
        }
        return entidad;
    }

    /**
     * @private
     */
    persistirNotificacion(notificacion) {
        if (this.repository.notificaciones) {
            this.repository.notificaciones.push(notificacion);
        }
        return Promise.resolve(notificacion);
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default NotificacionesManager;
