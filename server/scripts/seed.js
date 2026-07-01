import 'dotenv/config';
import mongoose from 'mongoose';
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

// Dropear la base de datos completa antes de recrear los datos de seed.
await mongoose.connection.dropDatabase();
console.log('Base de datos eliminada. Recreando datos de seed...');

async function upsert(Model, filtro, datos) {
  let doc = await Model.findOne(filtro).exec();
  if (doc) return doc;
  doc = await Model.create({ ...filtro, ...datos });
  return doc;
}

function proximaFechaTurno(diaSemana, hora) {
  const [hh, mm] = hora.split(':').map(Number);
  const fecha = new Date();
  fecha.setUTCHours(hh, mm, 0, 0);

  let diasFaltantes = (diaSemana - fecha.getUTCDay() + 7) % 7;
  if (diasFaltantes === 0 && fecha <= new Date()) {
    diasFaltantes = 7;
  }

  fecha.setUTCDate(fecha.getUTCDate() + diasFaltantes);
  return fecha;
}

function horaUtc(fecha) {
  return fecha.toISOString().slice(11, 16);
}

function turnosDeHoy(cantidad) {
  const ahora = new Date();
  const primeraFecha = new Date();
  primeraFecha.setUTCMinutes(0, 0, 0);
  primeraFecha.setUTCHours(Math.max(9, ahora.getUTCHours() + 1));

  if (primeraFecha.getUTCHours() > 20) {
    primeraFecha.setUTCHours(20, 0, 0, 0);
  }

  return Array.from({ length: cantidad }, (_item, indice) => {
    const fecha = new Date(primeraFecha);
    fecha.setUTCHours(primeraFecha.getUTCHours() + indice);
    return fecha;
  });
}


const userAdmin = await upsert(UsuarioModel, { nombreUsuario: 'admin' }, { password: 'admin', email: 'admin@sweetmedical.com', rol: 'admin' });
const userPaciente = await upsert(UsuarioModel, { nombreUsuario: 'user12345' }, { password: '1234', email: 'paciente@sweetmedical.com', rol: 'paciente' });
const userHouse = await upsert(UsuarioModel, { nombreUsuario: 'dhouse' }, { password: '1234', email: 'house@sweetmedical.com', rol: 'medico' });
const userGray = await upsert(UsuarioModel, { nombreUsuario: 'dgray' }, { password: '1234', email: 'gray@sweetmedical.com', rol: 'medico' });
const userNewPac = await upsert(UsuarioModel, { nombreUsuario: 'anya' }, { password: '1234', email: 'anya@sweetmedical.com', rol: 'paciente' });
const userNewMed = await upsert(UsuarioModel, { nombreUsuario: 'dstrange' }, { password: '1234', email: 'strange@sweetmedical.com', rol: 'medico' });

const cardio = await upsert(EspecialidadModel, { nombre: 'Cardiologia' }, { duracionTurnoEnMins: 20, costoConsulta: 25000 });
const pediatria = await upsert(EspecialidadModel, { nombre: 'Pediatria' }, { duracionTurnoEnMins: 25, costoConsulta: 20000 });
const dermatologia = await upsert(EspecialidadModel, { nombre: 'Dermatologia' }, { duracionTurnoEnMins: 15, costoConsulta: 22000 });

const labSang = await upsert(PracticaModel, { codigo: 'LAB-SANG' }, { nombre: 'Extracción para análisis de sangre', duracionTurnoEnMins: 15, costo: 12000 });
const oftControl = await upsert(PracticaModel, { codigo: 'OFT-CONTROL' }, { nombre: 'Control oftalmológico', duracionTurnoEnMins: 25, costo: 10000 });
const odontoClean = await upsert(PracticaModel, { codigo: 'ODONTO-CLEAN' }, { nombre: 'Limpieza dental', duracionTurnoEnMins: 45, costo: 25000 });

const sedeCentro = await upsert(SedeModel, { nombre: 'Sede Centro' }, { direccion: 'Av. Siempreviva 123' });
const sedeNorte = await upsert(SedeModel, { nombre: 'Sede Norte' }, { direccion: 'Calle Falsa 456' });

const fechasTurnosHoy = turnosDeHoy(3);
const disponibilidadHoy = {
  diaSemana: fechasTurnosHoy[0].getUTCDay(),
  horaDesde: horaUtc(fechasTurnosHoy[0]),
  horaHasta: horaUtc(new Date(fechasTurnosHoy[fechasTurnosHoy.length - 1].getTime() + 60 * 60 * 1000)),
};

// Antepone la franja de "hoy" solo si no colisiona con una franja fija del mismo
// servicio ese mismo día. Si colisiona (p. ej. el seed corre un martes y ya hay
// una franja fija de MARTES para esa especialidad), la franja fija ya cubre hoy,
// así se evitan disponibilidades solapadas que generarían slots duplicados.
function conFranjaHoy(fijas, franjaHoy) {
  const colisiona = fijas.some(d =>
    d.diaSemana === franjaHoy.diaSemana &&
    String(d.especialidad ?? '') === String(franjaHoy.especialidad ?? '') &&
    String(d.practica ?? '') === String(franjaHoy.practica ?? '')
  );
  return colisiona ? [...fijas] : [franjaHoy, ...fijas];
}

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

const osdeOS = await upsert(ObraSocialModel, { nombre: 'OSDE' }, { planes: [planBasico._id, planPremium._id] });
const pasteurOS = await upsert(ObraSocialModel, { nombre: 'Luis Pasteur' }, { planes: [planBasico._id] });
const galenoOS = await upsert(ObraSocialModel, { nombre: 'Galeno' }, { planes: [planPremium._id] });

await upsert(MedicoModel, { matricula: '12345' }, {
  usuario: userHouse._id,
  nombre: 'Dr. House',
  especialidades: [cardio._id, pediatria._id],
  practicas: [labSang._id, oftControl._id],
  sedes: [sedeCentro._id, sedeNorte._id],
  disponibilidades: conFranjaHoy(
    [
      { diaSemana: DiaSemana.LUNES, horaDesde: '09:00', horaHasta: '13:00', sede: sedeCentro._id, especialidad: cardio._id, practica: null },
      { diaSemana: DiaSemana.MIERCOLES, horaDesde: '14:00', horaHasta: '18:00', sede: sedeCentro._id, especialidad: pediatria._id, practica: null },
      { diaSemana: DiaSemana.SABADO, horaDesde: '09:00', horaHasta: '13:00', sede: sedeNorte._id, especialidad: null, practica: labSang._id },
      { diaSemana: DiaSemana.LUNES, horaDesde: '14:00', horaHasta: '17:00', sede: sedeCentro._id, especialidad: null, practica: oftControl._id },
    ],
    { ...disponibilidadHoy, sede: sedeCentro._id, especialidad: cardio._id, practica: null }
  ),
});

await upsert(MedicoModel, { matricula: '12346' }, {
  usuario: userGray._id,
  nombre: 'Dra. Gray',
  especialidades: [dermatologia._id],
  practicas: [odontoClean._id],
  sedes: [sedeCentro._id],
  disponibilidades: conFranjaHoy(
    [
      { diaSemana: DiaSemana.MARTES, horaDesde: '10:00', horaHasta: '16:00', sede: sedeCentro._id, especialidad: dermatologia._id, practica: null },
      { diaSemana: DiaSemana.JUEVES, horaDesde: '10:00', horaHasta: '16:00', sede: sedeCentro._id, especialidad: null, practica: odontoClean._id },
    ],
    { ...disponibilidadHoy, sede: sedeCentro._id, especialidad: dermatologia._id, practica: null }
  ),
});

await upsert(MedicoModel, { matricula: '99999' }, {
  usuario: userNewMed._id,
  nombre: 'Dr. Strange',
  especialidades: [cardio._id],
  practicas: [],
  sedes: [sedeCentro._id],
  disponibilidades: [
    { diaSemana: DiaSemana.VIERNES, horaDesde: '10:00', horaHasta: '16:00', sede: sedeCentro._id, especialidad: cardio._id, practica: null },
  ],
});

await upsert(PacienteModel, { dni: '35123456' }, {
  usuario: userPaciente._id,
  nombre: 'Leo Messi',
  fechaNacimiento: new Date('1995-04-12'),
});
await upsert(PacienteModel, { dni: '35923446' }, {
  nombre: 'Carolina Lorenzini',
  fechaNacimiento: new Date('1980-04-12'),
});


await upsert(PacienteModel, { dni: '40111222' }, {
  nombre: 'Bruno Hernandez',
  fechaNacimiento: new Date('1990-01-01'),
});

// OSDE / Básico: cardio PARCIAL 30%, pediatría PARCIAL 50%,
// labSang TOTAL (gratis), oftControl PARCIAL 40%; dermat y odontoClean sin cobertura.
await upsert(PacienteModel, { dni: '40111223' }, {
  usuario: userNewPac._id,
  nombre: 'Anya Taylor',
  fechaNacimiento: new Date('1992-03-15'),
  obraSocial: osdeOS._id,
  plan: planBasico._id,
});

// OSDE / Premium: cardio y pediatría TOTAL (gratis), dermat PARCIAL 80%,
// labSang y oftControl TOTAL, odontoClean PARCIAL 60%.
await upsert(PacienteModel, { dni: '40111224' }, {
  nombre: 'Carlos Tevez',
  fechaNacimiento: new Date('1985-07-22'),
  obraSocial: osdeOS._id,
  plan: planPremium._id,
});

// Luis Pasteur / Básico: mismas coberturas que el plan Básico de OSDE,
// pero a través de otra obra social.
await upsert(PacienteModel, { dni: '40111225' }, {
  nombre: 'Lucas Rodriguez',
  fechaNacimiento: new Date('1988-11-05'),
  obraSocial: pasteurOS._id,
  plan: planBasico._id,
});

// Galeno / Premium: mismas coberturas que Premium de OSDE pero por otra obra social.
await upsert(PacienteModel, { dni: '40111226' }, {
  nombre: 'Esteban LaFuente',
  fechaNacimiento: new Date('1980-02-14'),
  obraSocial: galenoOS._id,
  plan: planPremium._id,
});

const pacientesSeed = await PacienteModel.find().sort({ dni: 1 }).exec();
const medicoHouseHoy = await MedicoModel.findOne({ matricula: '12345' }).exec();
const medicoGrayHoy = await MedicoModel.findOne({ matricula: '12346' }).exec();

async function crearTurnosDeHoyParaMedico({ medico, especialidad, costo, pacientesOffset = 0 }) {
  if (!medico || !pacientesSeed.length) return;

  for (const [indice, fechaHora] of fechasTurnosHoy.entries()) {
    const paciente = pacientesSeed[(indice + pacientesOffset) % pacientesSeed.length];
    await upsert(TurnoModel, { medico: medico._id, paciente: paciente._id, fechaHora }, {
      medico: medico._id,
      paciente: paciente._id,
      fechaHora,
      especialidad,
      practica: null,
      estado: 'RESERVADO',
      costo,
      sede: sedeCentro._id,
      historialEstados: [{ fechaHoraIngreso: new Date(), estado: 'RESERVADO', motivo: 'Seed turno de hoy', usuario: userAdmin._id }]
    });
  }
}

await crearTurnosDeHoyParaMedico({
  medico: medicoHouseHoy,
  especialidad: cardio._id,
  costo: 25000,
});

await crearTurnosDeHoyParaMedico({
  medico: medicoGrayHoy,
  especialidad: dermatologia._id,
  costo: 22000,
  pacientesOffset: 3,
});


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

// 8. Turnos de ejemplo y recordatorio asociado
// El turno se ubica en el próximo LUNES 10:00 UTC, dentro de la franja
// "LUNES 09:00–13:00 · cardio · sedeCentro" de Dr. House definida arriba.
const turnoFecha = proximaFechaTurno(DiaSemana.LUNES, '10:00');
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
    historialEstados: [{ fechaHoraIngreso: new Date(), estado: 'CONFIRMADO', motivo: '', usuario: userAdmin._id }]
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

// Más notificaciones para userPaciente (Leo Messi)
await upsert(NotificacionModel, { destinatario: userPaciente._id, mensaje: 'Turno cancelado por Dr. House debido a imprevistos' }, {
  destinatario: userPaciente._id,
  remitente: userHouse._id,
  mensaje: 'Turno cancelado por Dr. House debido a imprevistos',
  leida: true,
});
// Más notificaciones para userHouse (Dr. House)
await upsert(NotificacionModel, { destinatario: userHouse._id, mensaje: 'Turno cancelado por Ana Basico OSDE' }, {
  destinatario: userHouse._id,
  remitente: userPaciente._id,
  mensaje: 'Turno cancelado por Ana',
  leida: true,
});
await upsert(NotificacionModel, { destinatario: userHouse._id, mensaje: 'Recordatorio: Tienes 3 consultas pendientes hoy en Sede Centro' }, {
  destinatario: userHouse._id,
  remitente: userAdmin._id,
  mensaje: 'Recordatorio: Tienes 3 consultas pendientes hoy en Sede Centro',
  leida: false,
});

// Más notificaciones para userGray (Dra. Gray)
await upsert(NotificacionModel, { destinatario: userGray._id, mensaje: 'Nuevo turno reservado por Carlos Premium OSDE' }, {
  destinatario: userGray._id,
  remitente: userPaciente._id,
  mensaje: 'Nuevo turno reservado por Carlos',
  leida: false,
});

const turnoFechaNew = proximaFechaTurno(DiaSemana.VIERNES, '11:00');
const medicoNewDoc = await MedicoModel.findOne({ matricula: '99999' }).exec();
const pacienteNewDoc = await PacienteModel.findOne({ dni: '40111223' }).exec();
if (medicoNewDoc && pacienteNewDoc) {
  const turnoNew = await upsert(TurnoModel, { medico: medicoNewDoc._id, paciente: pacienteNewDoc._id, fechaHora: turnoFechaNew }, {
    medico: medicoNewDoc._id,
    paciente: pacienteNewDoc._id,
    fechaHora: turnoFechaNew,
    especialidad: cardio._id,
    estado: 'CONFIRMADO',
    costo: 25000,
    sede: sedeCentro._id,
    historialEstados: [{ fechaHoraIngreso: new Date(), estado: 'CONFIRMADO', motivo: '', usuario: userAdmin._id }]
  });

  await upsert(NotificacionModel, { destinatario: userNewPac._id, mensaje: 'Tu turno fue confirmado por Dr. Strange' }, {
    destinatario: userNewPac._id,
    remitente: userNewMed._id,
    mensaje: 'Tu turno fue confirmado por Dr. Strange',
    turno: turnoNew._id,
    leida: false
  });
}

// 9. Turno reservado en la próxima franja de disponibilidad real del médico
// (necesario para tests que dependen del seed). Usa la primera disponibilidad
// del primer médico encontrado, calculando la próxima fecha donde caiga ese día.
const medicoForNext = await MedicoModel.findOne().exec();
const pacienteForNext = await PacienteModel.findOne({ dni: '35123456' }).exec() || await PacienteModel.findOne().exec();
if (medicoForNext && pacienteForNext && medicoForNext.disponibilidades?.length) {
  const disp = medicoForNext.disponibilidades[0];
  const proximaFecha = proximaFechaTurno(disp.diaSemana, disp.horaDesde);

  await upsert(TurnoModel, { medico: medicoForNext._id, paciente: pacienteForNext._id, fechaHora: proximaFecha }, {
    medico: medicoForNext._id,
    paciente: pacienteForNext._id,
    fechaHora: proximaFecha,
    especialidad: disp.especialidad ?? null,
    practica: disp.practica ?? null,
    estado: 'RESERVADO',
    costo: 1000,
    sede: disp.sede,
    historialEstados: [{ fechaHoraIngreso: new Date(), estado: 'RESERVADO', motivo: '', usuario: userAdmin._id }]
  });
}

console.log('Seed unificado completado.');
await disconnectMongo();
process.exit(0);
