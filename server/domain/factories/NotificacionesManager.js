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
    notificarCancelacionTurno(turno, solicitante = 'paciente') {
        try {
            const notificacion = this.factory.crearNotificacionCancelacionTurno(turno, solicitante);
            return this.persistirNotificacion(notificacion);
        } catch (error) {
            console.error('Error al crear notificación de cancelación:', error);
            return Promise.resolve(null);
        }
    }

    /**
     * @param {Turno} turno
     * @returns {Promise<Notificacion[]>}
     */
    notificarRecordatorioDiaPrevio(turno) {
        try {
            const notificacionMedico = this.factory.crearNotificacionRecordatorioDiaPrevio(
                turno,
                turno.medico.id || turno.medico,
                true
            );
            const notificacionPaciente = this.factory.crearNotificacionRecordatorioDiaPrevio(
                turno,
                turno.paciente.id || turno.paciente,
                false
            );

            return Promise.all([
                this.persistirNotificacion(notificacionMedico),
                this.persistirNotificacion(notificacionPaciente)
            ]);
        } catch (error) {
            console.error('Error al crear notificaciones de recordatorio:', error);
            return Promise.resolve([]);
        }
    }

    /**
     * Notificar recordatorios al usuario loguearse.
     * Se llama desde el controller de login.
     * Busca turnos confirmados para mañana y envía recordatorios a médico y paciente.
     * 
     * @param {string} usuarioId - ID del usuario que se loguea
     * @param {TurnoService} turnoService - instancia del servicio de turnos
     * @returns {Promise<Notificacion[]>}
     */
    async notificarRecordatorioAlLoguearse(usuarioId, turnoService) {
        try {
            const ahora = new Date();
            const mañana = new Date(ahora);
            mañana.setDate(mañana.getDate() + 1);

            // Buscar turnos del usuario para mañana
            const turnos = await turnoService.obtenerTurnosPorPacienteYEstado(usuarioId, 'futuros');
            const turnosMañana = turnos.filter(t => {
                const fechaTurno = new Date(t.fechaHora);
                return fechaTurno.toDateString() === mañana.toDateString();
            });

            if (turnosMañana.length === 0) {
                return Promise.resolve([]);
            }

            // Crear recordatorios para cada turno
            const notificaciones = [];
            for (const turno of turnosMañana) {
                // Recordatorio para el paciente
                const notifPaciente = this.factory.crearNotificacionRecordatorioDiaPrevio(
                    turno,
                    turno.paciente.id || turno.paciente,
                    false
                );
                notificaciones.push(await this.persistirNotificacion(notifPaciente));

                // Recordatorio para el médico (si se loguea un médico, notificar)
                if (String(turno.medico.id || turno.medico) === String(usuarioId)) {
                    const notifMedico = this.factory.crearNotificacionRecordatorioDiaPrevio(
                        turno,
                        turno.medico.id || turno.medico,
                        true
                    );
                    notificaciones.push(await this.persistirNotificacion(notifMedico));
                }
            }

            return Promise.resolve(notificaciones);
        } catch (error) {
            console.error('Error al notificar recordatorios al login:', error);
            return Promise.resolve([]);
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
