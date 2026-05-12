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
            // Persistir notificación de aceptación
            const aceptacion = this.persistirNotificacion(notificacion);

            // Crear y persistir recordatorio que será visible un día antes
            try {
                const pacienteId = turno.paciente?.id ?? turno.paciente;
                const recordatorio = this.factory.crearNotificacionRecordatorioDiaPrevio(turno, pacienteId, false);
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
     * Actualiza el recordatorio asociado a un turno (p. ej. si cambió la fecha).
     * @param {Turno} turno
     */
    actualizarRecordatorioTurno(turno) {
        try {
            const turnoId = turno.id ?? turno;
            const recordatorios = this.repository.buscarPorTurnoId(turnoId) || [];

            recordatorios.forEach(r => {
                // Regenerar mensaje y diaVisible desde la factory para evitar manipulaciones frágiles de strings
                const destinatarioId = r.toJSON().destinatario;
                const esMedico = String(destinatarioId) === String(turno.medico?.id ?? turno.medico);
                const nuevoRecordatorio = this.factory.crearNotificacionRecordatorioDiaPrevio(turno, destinatarioId, esMedico);

                r.actualizar({
                    mensaje: nuevoRecordatorio.toJSON().mensaje,
                    diaVisible: nuevoRecordatorio.toJSON().diaVisible,
                    turnoId: nuevoRecordatorio.toJSON().turnoId
                });
            });

            return Promise.resolve(recordatorios);
        } catch (error) {
            console.error('Error actualizando recordatorio:', error);
            return Promise.resolve(null);
        }
    }

    /**
     * Elimina recordatorios asociados a un turno (ej: al cancelar)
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
     * @param {Turno} turno
     * @param {string} solicitante - 'medico' o 'paciente'
     * @returns {Promise<Notificacion>}
     */
    notificarCancelacionTurno(turno, solicitante) {
        try {
            const notificacion = this.factory.crearNotificacionCancelacionTurno(turno, solicitante);
            // Eliminar recordatorios asociados al turno cancelado
            try {
                const turnoId = turno.id ?? turno;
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
