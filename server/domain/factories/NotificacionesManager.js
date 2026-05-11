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
     * @param {Turno} turno
     * @returns {Promise<Notificacion>}
     */
    notificarReservaTurno(turno) {
        try {
            const notificacion = this.factory.crearNotificacionReservaTurno(turno);
            return this.persistirNotificacion(notificacion);
        } catch (error) {
            console.error('Error al crear notificación de reserva:', error);
            // No lanzar para no interrumpir el flujo de turnos
            return Promise.resolve(null);
        }
    }

    /**
     * @param {Turno} turno
     * @returns {Promise<Notificacion>}
     */
    notificarAceptacionTurno(turno) {
        try {
            const notificacion = this.factory.crearNotificacionAceptacionTurno(turno);
            return this.persistirNotificacion(notificacion);
        } catch (error) {
            console.error('Error al crear notificación de aceptación:', error);
            return Promise.resolve(null);
        }
    }

    /**
     * @param {Turno} turno
     * @param {string} solicitante - 'medico' o 'paciente'
     * @returns {Promise<Notificacion>}
     */
    notificarCancelacionTurno(turno, solicitante) {
        try {
            const notificacion = this.factory.crearNotificacionCancelacionTurno(turno, solicitante);
            return this.persistirNotificacion(notificacion);
        } catch (error) {
            console.error('Error al crear notificación de cancelación:', error);
            return Promise.resolve(null);
        }
    }

    /**
     * Notificar recordatorios al usuario loguearse.
     * Se llamaria desde el controller de login.
     * Busca turnos confirmados para mañana y envía recordatorios a médico y paciente.
     * En algun momento se vera como se implementa
     * @param {string} usuarioId - ID del usuario que se loguea
     * @param {TurnoService} turnoService - instancia del servicio de turnos
     * @returns {Promise<Notificacion[]>}
     */
    async notificarRecordatorioAlLoguearse(usuarioId, turnoService) {
     
    }

    /**
     * @private
     * @param {Notificacion} notificacion
     * @returns {Promise<Notificacion>}
     */
    persistirNotificacion(notificacion) {
        // Acá se llamaría a un método de repository para persistencia en BD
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
