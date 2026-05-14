import Notificacion from '../models/Notificacion.js';
import Turno from '../models/Turno.js';

/**
 * Devuelve el id del Usuario asociado a una entidad (Paciente o Médico).
 * - Si recibe un Paciente/Médico con `.usuario`, devuelve `usuario.id`.
 * - Si recibe un objeto con `.id` (sin `.usuario`), devuelve `.id`.
 * - Si recibe un string/number, lo devuelve tal cual.
 */
function obtenerIdUsuario(entidad) {
  if (entidad === null || entidad === undefined) return entidad;

  if (typeof entidad === 'object') {
    const usuario = entidad.usuario;

    if (usuario !== undefined && usuario !== null) {
      return typeof usuario === 'object'
        ? (usuario._id ?? usuario.id ?? usuario)
        : usuario;
    }

    return entidad._id ?? entidad.id ?? entidad;
  }

  return entidad;
}

function obtenerNombreEntidad(entidad) {
  const data = entidad?.toJSON ? entidad.toJSON() : entidad;
  return data?.nombre || data?.nombreCompleto || data?.usuario?.nombreUsuario || 'usuario';
}

function nombreDelServicio(turno) {
  const data = turno?.toJSON ? turno.toJSON() : turno;
  return data?.especialidad?.nombre || data?.practica?.nombre || 'consulta';
}

class FactoryNotificacion {
  /**
   * Notificación al médico cuando el paciente reserva un turno.
   * @param {Turno} turno
   * @returns {Notificacion}
   */
  static crearNotificacionReservaTurno(turno) {
    const medicoUsuarioId = obtenerIdUsuario(turno.medico);
    const pacienteUsuarioId = obtenerIdUsuario(turno.paciente);
    const servicio = nombreDelServicio(turno);
    const nombrePaciente = obtenerNombreEntidad(turno.paciente);

    const mensaje = `Nuevo turno reservado: ${nombrePaciente} - ${servicio}`;

    return new Notificacion(
      medicoUsuarioId,
      pacienteUsuarioId,
      mensaje,
      new Date(),
      null, false, null, turno.id ?? null
    );
  }

  /**
   * Notificación al paciente cuando el médico confirma el turno.
   * @param {Turno} turno
   * @returns {Notificacion}
   */
  static crearNotificacionAceptacionTurno(turno) {
    const pacienteUsuarioId = obtenerIdUsuario(turno.paciente);
    const medicoUsuarioId = obtenerIdUsuario(turno.medico);
    const fechaHora = new Date(turno.fechaHora).toISOString();
    const nombreMedico = obtenerNombreEntidad(turno.medico);

    const mensaje = `Tu turno fue confirmado con ${nombreMedico} para el ${fechaHora}`;

    return new Notificacion(
      pacienteUsuarioId,
      medicoUsuarioId,
      mensaje,
      new Date(),
      null, false, null, turno.id ?? null
    );
  }

  /**
   * Notificación al otro lado del turno cuando uno de los dos lo cancela.
   * El destinatario se deduce comparando `usuarioIdCancelador` contra los Usuarios del turno
   * (mismo patrón que `TurnoService._resolverAutor`).
   * @param {Turno} turno
   * @param {string} usuarioIdCancelador - id del Usuario que canceló
   * @returns {Notificacion}
   */
  static crearNotificacionCancelacionTurno(turno, usuarioIdCancelador) {
    const pacienteUsuarioId = obtenerIdUsuario(turno.paciente);
    const medicoUsuarioId = obtenerIdUsuario(turno.medico);
    const fechaHora = new Date(turno.fechaHora).toISOString();
    const idStr = String(usuarioIdCancelador);

    let destinatarioId;
    let remitenteId;
    let mensaje;

    if (pacienteUsuarioId !== undefined && String(pacienteUsuarioId) === idStr) {
      // Canceló el paciente → notificar al médico
      destinatarioId = medicoUsuarioId;
      remitenteId = pacienteUsuarioId;
      const nombrePaciente = obtenerNombreEntidad(turno.paciente);
      mensaje = `Cancelación: El turno con ${nombrePaciente} del ${fechaHora} fue cancelado`;
    } else if (medicoUsuarioId !== undefined && String(medicoUsuarioId) === idStr) {
      // Canceló el médico → notificar al paciente
      destinatarioId = pacienteUsuarioId;
      remitenteId = medicoUsuarioId;
      const nombreMedico = obtenerNombreEntidad(turno.medico);
      mensaje = `Cancelación: El turno con ${nombreMedico} del ${fechaHora} fue cancelado`;
    } else {
      // El service ya valida con _resolverAutor; este fallback solo previene crash en uso defensivo.
      throw new Error('usuarioIdCancelador no corresponde al paciente ni al médico del turno');
    }

    return new Notificacion(
      destinatarioId,
      remitenteId,
      mensaje,
      new Date(),
      null, false, null, turno.id ?? null
    );
  }

  /**
   * Notificación al otro lado del turno cuando uno de los dos lo reprograma.
   * El destinatario se deduce comparando `usuarioIdReprogramador` contra los Usuarios del turno
   * (mismo patrón que `crearNotificacionCancelacionTurno`).
   * @param {Turno} turno - turno ya actualizado con la nueva fechaHora
   * @param {string} usuarioIdReprogramador - id del Usuario que reprogramó
   * @param {Date|string} fechaHoraAnterior - fechaHora original del turno antes de reprogramar
   * @returns {Notificacion}
   */
  static crearNotificacionReprogramacionTurno(turno, usuarioIdReprogramador, fechaHoraAnterior) {
    const pacienteUsuarioId = obtenerIdUsuario(turno.paciente);
    const medicoUsuarioId = obtenerIdUsuario(turno.medico);
    const fechaAnteriorIso = new Date(fechaHoraAnterior).toISOString();
    const fechaNuevaIso = new Date(turno.fechaHora).toISOString();
    const idStr = String(usuarioIdReprogramador);

    let destinatarioId;
    let remitenteId;
    let mensaje;

    if (pacienteUsuarioId !== undefined && String(pacienteUsuarioId) === idStr) {
      destinatarioId = medicoUsuarioId;
      remitenteId = pacienteUsuarioId;
      const nombrePaciente = obtenerNombreEntidad(turno.paciente);
      mensaje = `Reprogramación: ${nombrePaciente} reprogramó su turno del ${fechaAnteriorIso} para el ${fechaNuevaIso}`;
    } else if (medicoUsuarioId !== undefined && String(medicoUsuarioId) === idStr) {
      destinatarioId = pacienteUsuarioId;
      remitenteId = medicoUsuarioId;
      const nombreMedico = obtenerNombreEntidad(turno.medico);
      mensaje = `Reprogramación: ${nombreMedico} reprogramó tu turno del ${fechaAnteriorIso} para el ${fechaNuevaIso}`;
    } else {
      throw new Error('usuarioIdReprogramador no corresponde al paciente ni al médico del turno');
    }

    return new Notificacion(
      destinatarioId,
      remitenteId,
      mensaje,
      new Date(),
      null, false, null, turno.id ?? null
    );
  }

  /**
   * Notificación al paciente cuando el médico marca el turno como realizado.
   * @param {Turno} turno
   * @returns {Notificacion}
   */
  static crearNotificacionRealizacionTurno(turno) {
    const pacienteUsuarioId = obtenerIdUsuario(turno.paciente);
    const medicoUsuarioId = obtenerIdUsuario(turno.medico);
    const fechaHora = new Date(turno.fechaHora).toISOString();
    const nombreMedico = obtenerNombreEntidad(turno.medico);

    const mensaje = `Tu turno con ${nombreMedico} del ${fechaHora} fue marcado como realizado`;

    return new Notificacion(
      pacienteUsuarioId,
      medicoUsuarioId,
      mensaje,
      new Date(),
      null, false, null, turno.id ?? null
    );
  }

  /**
   * Recordatorio "día previo" para un destinatario específico (paciente o médico).
   * `destinatarioUsuarioId` debe ser un id de Usuario (no de Paciente/Medico).
   * @param {Turno} turno
   * @param {string} destinatarioUsuarioId
   * @param {boolean} esMedico - true si el destinatario es el médico
   * @returns {Notificacion}
   */
  static crearNotificacionRecordatorioDiaPrevio(turno, destinatarioUsuarioId, esMedico = false) {
    const fechaHora = new Date(turno.fechaHora).toISOString();
    const contraparte = esMedico ? turno.paciente : turno.medico;
    const nombreContraparte = obtenerNombreEntidad(contraparte);
    const mensaje = `Recordatorio: Mañana tienes turno con ${nombreContraparte} a las ${fechaHora}`;

    const diaVisible = new Date(turno.fechaHora);
    diaVisible.setUTCDate(diaVisible.getUTCDate() - 1);

    return new Notificacion(
      destinatarioUsuarioId,
      null,
      mensaje,
      new Date(),
      null, false, diaVisible, turno.id ?? null
    );
  }
}

export default FactoryNotificacion;
