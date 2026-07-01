import Especialidad from './Especialidad.js';
import Practica from './Practica.js';
import Medico from './Medico.js';
import { DiaSemana, EstadoTurno } from '../enums/Enums.js';

const MINUTOS_POR_DIA = 24 * 60;
const DIAS_DEFAULT_RANGO = 30;

class Agenda {
  /**
   * Genera slots disponibles de una especialidad puntual de un médico.
   * @param {Especialidad} especialidad
   * @param {Medico} medico
   * @param {{fechaDesde?: Date, fechaHasta?: Date, sedeId?: string, turnosOcupados?: object[]}} [opciones]
   * @returns {object[]} slots con shape { medico, especialidad, practica:null, sede, fechaHora, duracionMins, costoBase }
   */
  static generarTurnosParaEspecialidad(especialidad, medico, opciones = {}) {
    if (!especialidad || !medico) return [];
    return Agenda._generarSlotsParaServicio({
      medico,
      especialidad,
      practica: null,
      duracion: especialidad.duracionTurnoEnMins,
      costoBase: especialidad.costoConsulta,
      ...opciones
    });
  }

  /**
   * Genera slots disponibles de una práctica puntual de un médico.
   * @param {Practica} practica
   * @param {Medico} medico
   * @param {{fechaDesde?: Date, fechaHasta?: Date, sedeId?: string, turnosOcupados?: object[]}} [opciones]
   * @returns {object[]}
   */
  static generarTurnosParaPractica(practica, medico, opciones = {}) {
    if (!practica || !medico) return [];
    return Agenda._generarSlotsParaServicio({
      medico,
      especialidad: null,
      practica,
      duracion: practica.duracionTurnoEnMins,
      costoBase: practica.costo,
      ...opciones
    });
  }

  /**
   * Genera slots disponibles para todos los servicios del médico, filtrables por especialidad/práctica/sede.
   * @param {Medico} medico
   * @param {{fechaDesde?: Date, fechaHasta?: Date, especialidadId?: string, practicaId?: string, sedeId?: string, turnosOcupados?: object[]}} [opciones]
   * @returns {object[]}
   */
  static refrescarTurnosSegunDisponibilidadDel(medico, opciones = {}) {
    if (!medico) return [];

    const { especialidadId, practicaId, ...resto } = opciones;
    const slots = [];

    const especialidades = medico.especialidades ?? [];
    const practicas = medico.practicas ?? [];

    const especialidadesEnAlcance = especialidadId
      ? especialidades.filter(e => String(e.id) === String(especialidadId))
      : (practicaId ? [] : especialidades);

    const practicasEnAlcance = practicaId
      ? practicas.filter(p => String(p.id) === String(practicaId))
      : (especialidadId ? [] : practicas);

    for (const esp of especialidadesEnAlcance) {
      slots.push(...Agenda.generarTurnosParaEspecialidad(esp, medico, resto));
    }
    for (const pr of practicasEnAlcance) {
      slots.push(...Agenda.generarTurnosParaPractica(pr, medico, resto));
    }

    return slots;
  }

  /**
   * @private
   * Filtra las disponibilidades del médico por el servicio (especialidad o práctica) y,
   * opcionalmente, por sede. La sede del slot la dicta la propia DisponibilidadHoraria.
   */
  static _generarSlotsParaServicio({
    medico, especialidad, practica, duracion, costoBase,
    fechaDesde, fechaHasta, sedeId, turnosOcupados = []
  }) {
    if (!duracion || duracion <= 0) return [];

    const ahora = new Date();
    const desde = fechaDesde ? new Date(fechaDesde) : Agenda._inicioDelDia(ahora);
    const hasta = fechaHasta
      ? Agenda._finDelDia(new Date(fechaHasta))
      : Agenda._finDelDia(Agenda._sumarDias(ahora, DIAS_DEFAULT_RANGO));

    if (isNaN(desde.getTime()) || isNaN(hasta.getTime()) || desde > hasta) return [];

    const disponibilidades = (medico.disponibilidades ?? []).filter(disp => {
      if (especialidad && String(disp.especialidad?.id) !== String(especialidad.id)) return false;
      if (practica && String(disp.practica?.id) !== String(practica.id)) return false;
      if (sedeId && String(disp.sede?.id) !== String(sedeId)) return false;
      return true;
    });

    if (disponibilidades.length === 0) return [];

    const ocupadosPorMedico = (turnosOcupados ?? []).filter(t => Agenda._mismoMedico(t, medico));

    const slots = [];
    const clavesVistas = new Set();
    const cursor = new Date(desde);

    while (cursor <= hasta) {
      const diaEnum = Agenda._diaSemanaEnumDe(cursor);

      for (const disp of disponibilidades) {
        if (disp.diaSemana !== diaEnum) continue;

        const [hDesdeH, hDesdeM] = disp.horaDesde.split(':').map(Number);
        const [hHastaH, hHastaM] = disp.horaHasta.split(':').map(Number);
        const minutosInicio = hDesdeH * 60 + hDesdeM;
        const minutosFin = hHastaH * 60 + hHastaM;

        for (let m = minutosInicio; m + duracion <= minutosFin; m += duracion) {
          const fechaHora = new Date(cursor);
          fechaHora.setUTCHours(Math.floor(m / 60), m % 60, 0, 0);

          if (fechaHora < ahora) continue;
          if (Agenda._estaOcupado(fechaHora, duracion, ocupadosPorMedico)) continue;

          const sedeId = disp.sede?.id ?? disp.sede?._id ?? null;
          const clave = `${sedeId}|${fechaHora.getTime()}`;
          if (clavesVistas.has(clave)) continue;
          clavesVistas.add(clave);

          slots.push({
            medico,
            especialidad: especialidad ?? null,
            practica: practica ?? null,
            sede: disp.sede ?? null,
            fechaHora,
            duracionMins: duracion,
            costoBase
          });
        }
      }

      cursor.setUTCDate(cursor.getUTCDate() + 1);
      cursor.setUTCHours(0, 0, 0, 0);
    }

    return slots;
  }

  static _diaSemanaEnumDe(date) {
    return date.getUTCDay();
  }

  static _inicioDelDia(date) {
    const d = new Date(date);
    d.setUTCHours(0, 0, 0, 0);
    return d;
  }

  static _finDelDia(date) {
    const d = new Date(date);
    d.setUTCHours(23, 59, 59, 999);
    return d;
  }

  static _sumarDias(date, dias) {
    const d = new Date(date);
    d.setUTCDate(d.getUTCDate() + dias);
    return d;
  }

  static _mismoMedico(turno, medico) {
    const turnoMedicoId = turno?.medico?.id ?? turno?.medico;
    return String(turnoMedicoId) === String(medico.id);
  }

  static _estaOcupado(slotInicio, duracionSlot, turnos) {
    const slotFin = new Date(slotInicio.getTime() + duracionSlot * 60 * 1000);

    return turnos.some(t => {
      if (t.estado === EstadoTurno.CANCELADO) return false;

      const tInicio = new Date(t.fechaHora);
      if (isNaN(tInicio.getTime())) return false;

      const duracionTurno = t.practica?.duracionTurnoEnMins ?? 30;
      const tFin = new Date(tInicio.getTime() + duracionTurno * 60 * 1000);

      return slotInicio < tFin && tInicio < slotFin;
    });
  }
}

export default Agenda;
