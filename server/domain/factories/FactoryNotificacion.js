import Notificacion from '../models/Notificacion.js';
import Turno from '../models/Turno.js';

class FactoryNotificacion {
  /**
   * @param {Turno} turno
   * @returns {Notificacion}
   */
  static crearNotificacionReservaTurno(turno) {
    const paciente = turno.paciente.toJSON ? turno.paciente.toJSON() : turno.paciente;
    const practica = turno.toJSON().practica;
    const especialidad = turno.toJSON().practica?.especialidad || 'especialidad';
    
    const mensaje = `Nuevo turno reservado: ${paciente.nombre || paciente.nombreCompleto} - ${especialidad}`;
    const medicoId = turno.medico.id || turno.medico;
    
    return new Notificacion(
      medicoId,
      turno.paciente.id || turno.paciente,
      mensaje,
      new Date()
    );
  }

  /**
   * @param {Turno} turno
   * @returns {Notificacion}
   */
  static crearNotificacionAceptacionTurno(turno) {
    const medico = turno.medico.toJSON ? turno.medico.toJSON() : turno.medico;
    const fechaHora = new Date(turno.fechaHora).toLocaleString('es-AR');
    
    const mensaje = `Tu turno fue confirmado con ${medico.nombre || medico.nombreCompleto} para el ${fechaHora}`;
    const pacienteId = turno.paciente.id || turno.paciente;
    
    return new Notificacion(
      pacienteId,
      turno.medico.id || turno.medico,
      mensaje,
      new Date()
    );
  }

  /**
   * @param {Turno} turno
   * @param {string} solicitante - 'medico' o 'paciente' (quién canceló)
   * @returns {Notificacion}
   */
  static crearNotificacionCancelacionTurno(turno, solicitante = 'paciente') {
    const fechaHora = new Date(turno.fechaHora).toLocaleString('es-AR');
    let destinatarioId;
    let remitente;
    let mensaje;

    if (solicitante === 'paciente') {
      // Notificar al médico
      destinatarioId = turno.medico.id || turno.medico;
      remitente = turno.paciente.id || turno.paciente;
      const paciente = turno.paciente.toJSON ? turno.paciente.toJSON() : turno.paciente;
      mensaje = `Cancelación: El turno con ${paciente.nombre || paciente.nombreCompleto} del ${fechaHora} fue cancelado`;
    } else {
      // Notificar al paciente
      destinatarioId = turno.paciente.id || turno.paciente;
      remitente = turno.medico.id || turno.medico;
      const medico = turno.medico.toJSON ? turno.medico.toJSON() : turno.medico;
      mensaje = `Cancelación: El turno con ${medico.nombre || medico.nombreCompleto} del ${fechaHora} fue cancelado`;
    }

    return new Notificacion(destinatarioId, remitente, mensaje, new Date());
  }

  /**
   * @param {Turno} turno
   * @param {string} destinatarioId - id del médico o paciente
   * @param {boolean} esMedico - true si el destinatario es médico
   * @returns {Notificacion}
   */
  static crearNotificacionRecordatorioDiaPrevio(turno, destinatarioId, esMedico = false) {
    const fechaHora = new Date(turno.fechaHora).toLocaleString('es-AR');
    let mensaje;

    if (esMedico) {
      const paciente = turno.paciente.toJSON ? turno.paciente.toJSON() : turno.paciente;
      mensaje = `Recordatorio: Mañana tienes turno con ${paciente.nombre || paciente.nombreCompleto} a las ${fechaHora}`;
    } else {
      const medico = turno.medico.toJSON ? turno.medico.toJSON() : turno.medico;
      mensaje = `Recordatorio: Mañana tienes turno con ${medico.nombre || medico.nombreCompleto} a las ${fechaHora}`;
    }

    return new Notificacion(destinatarioId, esMedico ? 'sistema' : 'sistema', mensaje, new Date());
  }

}

export default FactoryNotificacion;