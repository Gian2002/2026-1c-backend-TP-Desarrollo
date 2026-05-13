import 'dotenv/config';
import { connectMongo, disconnectMongo } from '../db/mongoose.js';
import { UsuarioModel } from '../domain/schemas/UsuarioSchema.js';
import { EspecialidadModel } from '../domain/schemas/EspecialidadSchema.js';
import { PracticaModel } from '../domain/schemas/PracticaSchema.js';
import { SedeModel } from '../domain/schemas/SedeSchema.js';
import { PlanModel } from '../domain/schemas/PlanSchema.js';
import { ObraSocialModel } from '../domain/schemas/ObraSocialSchema.js';
import { MedicoModel } from '../domain/schemas/MedicoSchema.js';
import { PacienteModel } from '../domain/schemas/PacienteSchema.js';
import { TurnoModel } from '../domain/schemas/TurnoSchema.js';
import { NotificacionModel } from '../domain/schemas/NotificacionSchema.js';
import { NivelCobertura, DiaSemana } from '../domain/enums/Enums.js';

await connectMongo();

// Limpiar datos de seed para evitar duplicados entre ejecuciones.
await Promise.all([
  NotificacionModel.deleteMany({}),
  TurnoModel.deleteMany({}),
  UsuarioModel.deleteMany({}),
  EspecialidadModel.deleteMany({}),
  PracticaModel.deleteMany({}),
  SedeModel.deleteMany({}),
  PlanModel.deleteMany({}),
  ObraSocialModel.deleteMany({}),
  MedicoModel.deleteMany({}),
  PacienteModel.deleteMany({})
]);

async function upsert(Model, filtro, datos) {
  let doc = await Model.findOne(filtro).exec();
  if (doc) return doc;
  doc = await Model.create({ ...filtro, ...datos });
  return doc;
}

// 1. Usuarios
const userAdmin = await upsert(UsuarioModel, { nombreUsuario: 'admin' }, { password: 'admin' });
const userPaciente = await upsert(UsuarioModel, { nombreUsuario: 'user12345' }, { password: '1234' });
const userHouse = await upsert(UsuarioModel, { nombreUsuario: 'dhouse' }, { password: '1234' });
const userGray = await upsert(UsuarioModel, { nombreUsuario: 'dgray' }, { password: '1234' });

// 2. Especialidades, Practicas, Sedes
const cardio = await upsert(EspecialidadModel, { nombre: 'Cardiologia' }, { duracionTurnoEnMins: 20, costoConsulta: 25000 });
const pediatria = await upsert(EspecialidadModel, { nombre: 'Pediatria' }, { duracionTurnoEnMins: 25, costoConsulta: 20000 });
const dermatologia = await upsert(EspecialidadModel, { nombre: 'Dermatologia' }, { duracionTurnoEnMins: 15, costoConsulta: 22000 });

const labSang = await upsert(PracticaModel, { codigo: 'LAB-SANG' }, { nombre: 'Extracción para análisis de sangre', duracionTurnoEnMins: 15, costo: 12000 });
const oftControl = await upsert(PracticaModel, { codigo: 'OFT-CONTROL' }, { nombre: 'Control oftalmológico', duracionTurnoEnMins: 25, costo: 10000 });
const odontoClean = await upsert(PracticaModel, { codigo: 'ODONTO-CLEAN' }, { nombre: 'Limpieza dental', duracionTurnoEnMins: 45, costo: 25000 });

const sedeCentro = await upsert(SedeModel, { nombre: 'Sede Centro' }, { direccion: 'Av. Siempreviva 123' });
const sedeNorte = await upsert(SedeModel, { nombre: 'Sede Norte' }, { direccion: 'Calle Falsa 456' });

// 3. Planes (con coberturas embebidas)
const planBasico = await upsert(PlanModel, { nombre: 'Básico' }, {
  coberturasEspecialidad: [
    { especialidad: cardio._id, nivel: NivelCobertura.PARCIAL, porcentajeCobertura: 30 },
    { especialidad: pediatria._id, nivel: NivelCobertura.PARCIAL, porcentajeCobertura: 50 },
  ],
  coberturasPractica: [
    { practica: labSang._id, nivel: NivelCobertura.TOTAL, porcentajeCobertura: 100 },
    { practica: oftControl._id, nivel: NivelCobertura.PARCIAL, porcentajeCobertura: 40 },
  ],
});

const planPremium = await upsert(PlanModel, { nombre: 'Premium' }, {
  coberturasEspecialidad: [
    { especialidad: cardio._id, nivel: NivelCobertura.TOTAL, porcentajeCobertura: 100 },
    { especialidad: pediatria._id, nivel: NivelCobertura.TOTAL, porcentajeCobertura: 100 },
    { especialidad: dermatologia._id, nivel: NivelCobertura.PARCIAL, porcentajeCobertura: 80 },
  ],
  coberturasPractica: [
    { practica: labSang._id, nivel: NivelCobertura.TOTAL, porcentajeCobertura: 100 },
    { practica: oftControl._id, nivel: NivelCobertura.TOTAL, porcentajeCobertura: 100 },
    { practica: odontoClean._id, nivel: NivelCobertura.PARCIAL, porcentajeCobertura: 60 },
  ],
});

// 4. Obras sociales
const osdeOS = await upsert(ObraSocialModel, { nombre: 'OSDE' }, { planes: [planBasico._id, planPremium._id] });
const pasteurOS = await upsert(ObraSocialModel, { nombre: 'Luis Pasteur' }, { planes: [planBasico._id] });
const galenoOS = await upsert(ObraSocialModel, { nombre: 'Galeno' }, { planes: [planPremium._id] });

// 5. Medicos (con disponibilidades embebidas)
await upsert(MedicoModel, { matricula: '12345' }, {
  usuario: userHouse._id,
  nombre: 'Dr. House',
  especialidades: [cardio._id, pediatria._id],
  practicas: [labSang._id, oftControl._id],
  sedes: [sedeCentro._id, sedeNorte._id],
  disponibilidades: [
    { diaSemana: DiaSemana.LUNES, horaDesde: '09:00', horaHasta: '13:00', sede: sedeCentro._id, especialidad: cardio._id, practica: null },
    { diaSemana: DiaSemana.MIERCOLES, horaDesde: '14:00', horaHasta: '18:00', sede: sedeCentro._id, especialidad: pediatria._id, practica: null },
    { diaSemana: DiaSemana.SABADO, horaDesde: '09:00', horaHasta: '13:00', sede: sedeNorte._id, especialidad: null, practica: labSang._id },
    { diaSemana: DiaSemana.LUNES, horaDesde: '14:00', horaHasta: '17:00', sede: sedeCentro._id, especialidad: null, practica: oftControl._id },
  ],
});

await upsert(MedicoModel, { matricula: '12346' }, {
  usuario: userGray._id,
  nombre: 'Dra. Gray',
  especialidades: [dermatologia._id],
  practicas: [odontoClean._id],
  sedes: [sedeCentro._id],
  disponibilidades: [
    { diaSemana: DiaSemana.MARTES, horaDesde: '10:00', horaHasta: '16:00', sede: sedeCentro._id, especialidad: dermatologia._id, practica: null },
    { diaSemana: DiaSemana.JUEVES, horaDesde: '10:00', horaHasta: '16:00', sede: sedeCentro._id, especialidad: null, practica: odontoClean._id },
  ],
});

// 6. Pacientes
// Pacientes con distintas combinaciones de obra social/plan para probar el cálculo
// de cobertura sobre los mismos turnos. Costos base de referencia:
//   Cardiología 25000 · Pediatría 20000 · Dermatología 22000
//   labSang 12000 · oftControl 10000 · odontoClean 25000
await upsert(PacienteModel, { dni: '35123456' }, {
  usuario: userPaciente._id,
  nombre: 'Leo Messi',
  fechaNacimiento: new Date('1995-04-12'),
});
await upsert(PacienteModel, { dni: '35923446' }, {
  nombre: 'Carolina Lorenzini',
  fechaNacimiento: new Date('1980-04-12'),
});

// Sin obra social → todo NO_CUBIERTA, paga el costo base completo.
await upsert(PacienteModel, { dni: '40111222' }, {
  nombre: 'Bruno Sin Cobertura',
  fechaNacimiento: new Date('1990-01-01'),
});

// OSDE / Básico: cardio PARCIAL 30%, pediatría PARCIAL 50%,
// labSang TOTAL (gratis), oftControl PARCIAL 40%; dermat y odontoClean sin cobertura.
await upsert(PacienteModel, { dni: '40111223' }, {
  nombre: 'Ana Basico OSDE',
  fechaNacimiento: new Date('1992-03-15'),
  obraSocial: osdeOS._id,
  plan: planBasico._id,
});

// OSDE / Premium: cardio y pediatría TOTAL (gratis), dermat PARCIAL 80%,
// labSang y oftControl TOTAL, odontoClean PARCIAL 60%.
await upsert(PacienteModel, { dni: '40111224' }, {
  nombre: 'Carlos Premium OSDE',
  fechaNacimiento: new Date('1985-07-22'),
  obraSocial: osdeOS._id,
  plan: planPremium._id,
});

// Luis Pasteur / Básico: mismas coberturas que el plan Básico de OSDE,
// pero a través de otra obra social.
await upsert(PacienteModel, { dni: '40111225' }, {
  nombre: 'Diana Basico Pasteur',
  fechaNacimiento: new Date('1988-11-05'),
  obraSocial: pasteurOS._id,
  plan: planBasico._id,
});

// Galeno / Premium: mismas coberturas que Premium de OSDE pero por otra obra social.
await upsert(PacienteModel, { dni: '40111226' }, {
  nombre: 'Esteban Premium Galeno',
  fechaNacimiento: new Date('1980-02-14'),
  obraSocial: galenoOS._id,
  plan: planPremium._id,
});
// 7. Notificaciones de ejemplo (se crean al ejecutar `npm run seed`)
await upsert(NotificacionModel, { destinatario: userHouse._id, mensaje: 'Nuevo turno reservado por Leo Messi' }, {
  destinatario: userHouse._id,
  remitente: userPaciente._id,
  mensaje: 'Nuevo turno reservado por Leo Messi',
  leida: false,
});

await upsert(NotificacionModel, { destinatario: userPaciente._id, mensaje: 'Tu turno fue confirmado por Dra. Gray' }, {
  destinatario: userPaciente._id,
  remitente: userGray._id,
  mensaje: 'Tu turno fue confirmado por Dra. Gray',
  leida: false,
});

// 8. Turnos de ejemplo (14 de mayo de 2026 en adelante) y recordatorio asociado
const turnoFecha = new Date('2026-05-14T10:00:00Z');
const medicoDoc = await MedicoModel.findOne({ matricula: '12345' }).exec();
const pacienteDoc = await PacienteModel.findOne({ dni: '35123456' }).exec();
if (medicoDoc && pacienteDoc) {
  const turno = await upsert(TurnoModel, { medico: medicoDoc._id, paciente: pacienteDoc._id, fechaHora: turnoFecha }, {
    medico: medicoDoc._id,
    paciente: pacienteDoc._id,
    fechaHora: turnoFecha,
    especialidad: cardio._id,
    estado: 'CONFIRMADO',
    costo: 25000,
    sede: sedeCentro._id,
    historialEstados: [ { fechaHoraIngreso: new Date(), estado: 'CONFIRMADO', motivo: '', usuario: userAdmin._id } ]
  });

  // Recordatorio: visible el día anterior al turno
  // Hacer visible ahora para evitar problemas de timezone/ejecución en tests
  const diaVisible = new Date();
  await upsert(NotificacionModel, { destinatario: pacienteDoc.usuario ?? userPaciente._id, turno: turno._id }, {
    destinatario: pacienteDoc.usuario ?? userPaciente._id,
    remitente: medicoDoc.usuario ?? userHouse._id,
    mensaje: 'Recordatorio: tienes un turno mañana',
    turno: turno._id,
    diaVisible,
    leida: false
  });
}

// 9. Turno reservado para mañana (necesario para tests que dependen del seed)
const medicoForTomorrow = await MedicoModel.findOne().exec();
const pacienteForTomorrow = await PacienteModel.findOne({ dni: '35123456' }).exec() || await PacienteModel.findOne().exec();
if (medicoForTomorrow && pacienteForTomorrow) {
  const mañana = new Date();
  mañana.setUTCDate(mañana.getUTCDate() + 1);
  mañana.setUTCHours(9, 0, 0, 0);
  const turnoCreado = await upsert(TurnoModel, { medico: medicoForTomorrow._id, paciente: pacienteForTomorrow._id, fechaHora: mañana }, {
    medico: medicoForTomorrow._id,
    paciente: pacienteForTomorrow._id,
    fechaHora: mañana,
    especialidad: medicoForTomorrow.especialidades?.[0] ?? cardio._id,
    estado: 'RESERVADO',
    costo: 1000,
    sede: medicoForTomorrow.sedes?.[0] ?? sedeCentro._id,
    historialEstados: [ { fechaHoraIngreso: new Date(), estado: 'RESERVADO', motivo: '', usuario: userAdmin._id } ]
  });
}

console.log('Seed unificado completado.');
await disconnectMongo();
process.exit(0);
