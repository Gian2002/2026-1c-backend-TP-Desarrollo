import Notificacion from '../models/Notificacion.js';
import Turno from '../models/Turno.js';

function obtenerIdUsuario(entidad) {
  if (entidad === null || entidad === undefined) {
    return entidad;
  }

  if (typeof entidad === 'object') {
    const usuario = entidad.usuario;

    if (usuario !== undefined && usuario !== null) {
      if (typeof usuario === 'object') {
        return usuario.id ?? usuario;
      }

      return usuario;
    }

    return entidad.id ?? entidad;
  }

  return entidad;
}

function obtenerNombreEntidad(entidad) {
  const data = entidad?.toJSON ? entidad.toJSON() : entidad;
  return data?.nombre || data?.nombreCompleto || data?.usuario?.nombreUsuario || 'usuario';
}

class FactoryNotificacion {
  /**
   * @param {Turno} turno
   * @returns {Notificacion}
   */
  static crearNotificacionReservaTurno(turno) {
    const paciente = turno.paciente.toJSON ? turno.paciente.toJSON() : turno.paciente;
    const turnoData = turno.toJSON ? turno.toJSON() : turno;
    const especialidad = turnoData.practica?.especialidad || 'especialidad';
    const medicoId = obtenerIdUsuario(turno.medico);
    const pacienteId = obtenerIdUsuario(turno.paciente);
    
    const mensaje = `Nuevo turno reservado: ${obtenerNombreEntidad(paciente)} - ${especialidad}`;
    
    return new Notificacion(
      medicoId,
      pacienteId,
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
    
    const mensaje = `Tu turno fue confirmado con ${obtenerNombreEntidad(medico)} para el ${fechaHora}`;
    const pacienteId = obtenerIdUsuario(turno.paciente);
    const medicoId = obtenerIdUsuario(turno.medico);
    
    return new Notificacion(
      pacienteId,
      medicoId,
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
    const medicoId = obtenerIdUsuario(turno.medico);
    const pacienteId = obtenerIdUsuario(turno.paciente);
    let destinatarioId;
    let remitente;
    let mensaje;

    if (solicitante === 'paciente') {
      // Notificar al médico
      destinatarioId = medicoId;
      remitente = pacienteId;
      const paciente = turno.paciente.toJSON ? turno.paciente.toJSON() : turno.paciente;
      mensaje = `Cancelación: El turno con ${obtenerNombreEntidad(paciente)} del ${fechaHora} fue cancelado`;
    } else {
      // Notificar al paciente
      destinatarioId = pacienteId;
      remitente = medicoId;
      const medico = turno.medico.toJSON ? turno.medico.toJSON() : turno.medico;
      mensaje = `Cancelación: El turno con ${obtenerNombreEntidad(medico)} del ${fechaHora} fue cancelado`;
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
      mensaje = `Recordatorio: Mañana tienes turno con ${obtenerNombreEntidad(paciente)} a las ${fechaHora}`;
    } else {
      const medico = turno.medico.toJSON ? turno.medico.toJSON() : turno.medico;
      mensaje = `Recordatorio: Mañana tienes turno con ${obtenerNombreEntidad(medico)} a las ${fechaHora}`;
    }

      const fechaTurno = new Date(turno.fechaHora);
      const diaVisible = new Date(fechaTurno);
      diaVisible.setDate(diaVisible.getDate() - 1); // Esto no son 24hs exactas, pero es un dia antes.

    return new Notificacion(destinatarioId, esMedico ? 'sistema' : 'sistema', mensaje, new Date(), null, false, diaVisible, turno.id ?? turno.id);
  }

}

export default FactoryNotificacion;