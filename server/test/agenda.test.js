import Agenda from '../domain/models/Agenda.js';
import { DiaSemana } from '../domain/enums/Enums.js';

// Rango futuro de 10 días: cubre todos los días de la semana, y al ser futuro
// ningún slot cae antes de `new Date()` (así el test es determinístico).
const FECHA_DESDE = '2030-01-01';
const FECHA_HASTA = '2030-01-10';

const dermatologia = { id: 'esp-derma', nombre: 'Dermatologia', duracionTurnoEnMins: 15, costoConsulta: 22000 };
const sedeCentro = { id: 'sede-centro', nombre: 'Sede Centro' };

function claveSlot(slot) {
  return [
    slot.medico?.id,
    slot.especialidad?.id ?? null,
    slot.practica?.id ?? null,
    slot.sede?.id ?? null,
    new Date(slot.fechaHora).getTime()
  ].join('|');
}

describe('Agenda - disponibilidades solapadas', () => {
  test('no genera slots duplicados cuando dos disponibilidades del mismo servicio caen el mismo día y se solapan', () => {
    const medico = {
      id: 'med-gray',
      nombre: 'Dra. Gray',
      especialidades: [dermatologia],
      practicas: [],
      disponibilidades: [
        // Reproduce el caso del seed: `disponibilidadHoy` (09:00-12:00) coincidiendo
        // en día con la disponibilidad fija de MARTES (10:00-16:00). Solapan 10:00-12:00.
        { diaSemana: DiaSemana.MARTES, horaDesde: '09:00', horaHasta: '12:00', sede: sedeCentro, especialidad: dermatologia, practica: null },
        { diaSemana: DiaSemana.MARTES, horaDesde: '10:00', horaHasta: '16:00', sede: sedeCentro, especialidad: dermatologia, practica: null },
      ],
    };

    const slots = Agenda.refrescarTurnosSegunDisponibilidadDel(medico, {
      fechaDesde: FECHA_DESDE,
      fechaHasta: FECHA_HASTA,
      especialidadId: dermatologia.id,
    });

    const claves = slots.map(claveSlot);
    const clavesUnicas = new Set(claves);

    expect(claves.length).toBe(clavesUnicas.size);
  });
});
