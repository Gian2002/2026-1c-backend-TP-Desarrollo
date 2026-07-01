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
import { NivelCobertura, DiaSemana, EstadoTurno } from '../domain/enums/Enums.js';

await connectMongo();

// Dropear la base de datos completa antes de recrear los datos de seed.
await mongoose.connection.dropDatabase();
console.log('Base de datos eliminada. Recreando datos de seed...');

// ---------------------------------------------------------------------------
// Helpers
// ---------------------------------------------------------------------------

async function upsert(Model, filtro, datos) {
  let doc = await Model.findOne(filtro).exec();
  if (doc) return doc;
  doc = await Model.create({ ...filtro, ...datos });
  return doc;
}

// Próxima ocurrencia de un día de la semana a una hora dada (UTC).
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

// Fecha relativa al "ahora" real de ejecución. Sirve para los border cases
// (turno a 45 min, a 2 h, en el pasado, etc.) que dependen de la hora en que
// se corre el seed, igual que las validaciones de turnoService.
function enMinutos(minutos) {
  return new Date(Date.now() + minutos * 60 * 1000);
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

// Antepone la franja de "hoy" solo si no colisiona con una franja fija del mismo
// servicio ese mismo día, para evitar disponibilidades solapadas que generarían
// slots duplicados.
function conFranjaHoy(fijas, franjaHoy) {
  const colisiona = fijas.some(d =>
    d.diaSemana === franjaHoy.diaSemana &&
    String(d.especialidad ?? '') === String(franjaHoy.especialidad ?? '') &&
    String(d.practica ?? '') === String(franjaHoy.practica ?? '')
  );
  return colisiona ? [...fijas] : [franjaHoy, ...fijas];
}

// Replica la lógica de cobertura/costo de turnoService (_obtenerCoberturaParaSlot
// + _calcularCostoFinal) para que el `costo` guardado en cada turno sea coherente
// con el plan del paciente. Sin plan o sin cobertura => NO_CUBIERTA (paga todo).
function nivelYPorcentaje(planDoc, { especialidad, practica }) {
  if (!planDoc) return { nivel: NivelCobertura.NO_CUBIERTA, porcentaje: 0 };

  if (especialidad) {
    const cob = (planDoc.coberturasEspecialidad ?? []).find(
      c => String(c.especialidad) === String(especialidad._id)
    );
    return cob
      ? { nivel: cob.nivel, porcentaje: cob.porcentajeCobertura ?? 0 }
      : { nivel: NivelCobertura.NO_CUBIERTA, porcentaje: 0 };
  }
  if (practica) {
    const cob = (planDoc.coberturasPractica ?? []).find(
      c => String(c.practica) === String(practica._id)
    );
    return cob
      ? { nivel: cob.nivel, porcentaje: cob.porcentajeCobertura ?? 0 }
      : { nivel: NivelCobertura.NO_CUBIERTA, porcentaje: 0 };
  }
  return { nivel: NivelCobertura.NO_CUBIERTA, porcentaje: 0 };
}

function costoParaPaciente(planDoc, { especialidad, practica }) {
  const costoBase = especialidad ? especialidad.costoConsulta : practica.costo;
  const { nivel, porcentaje } = nivelYPorcentaje(planDoc, { especialidad, practica });
  if (nivel === NivelCobertura.TOTAL) return 0;
  if (nivel === NivelCobertura.NO_CUBIERTA) return costoBase;
  return Math.round(costoBase * (1 - porcentaje / 100) * 100) / 100;
}

// Construye un historialEstados coherente con el estado final del turno.
function historial(estadoFinal, { motivo = '', usuario = null, fechaFinal = new Date() } = {}) {
  const secuencias = {
    [EstadoTurno.RESERVADO]: [EstadoTurno.RESERVADO],
    [EstadoTurno.CONFIRMADO]: [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO],
    [EstadoTurno.CANCELADO]: [EstadoTurno.RESERVADO, EstadoTurno.CANCELADO],
    [EstadoTurno.REALIZADO]: [EstadoTurno.RESERVADO, EstadoTurno.CONFIRMADO, EstadoTurno.REALIZADO],
  };
  const secuencia = secuencias[estadoFinal] ?? [EstadoTurno.RESERVADO];
  const base = new Date(fechaFinal).getTime() - (secuencia.length - 1) * 60 * 60 * 1000;
  return secuencia.map((estado, i) => ({
    fechaHoraIngreso: new Date(base + i * 60 * 60 * 1000),
    estado,
    motivo: estado === estadoFinal ? motivo : '',
    usuario,
  }));
}

// ---------------------------------------------------------------------------
// Usuarios (uno por médico y por paciente de demo)
// ---------------------------------------------------------------------------

const userAdmin = await upsert(UsuarioModel, { nombreUsuario: 'admin' }, { password: 'admin', email: 'admin@sweetmedical.com', rol: 'admin' });

const userMessi = await upsert(UsuarioModel, { nombreUsuario: 'user12345' }, { password: '1234', email: 'messi@sweetmedical.com', rol: 'paciente' });
const userAnya = await upsert(UsuarioModel, { nombreUsuario: 'anya' }, { password: '1234', email: 'anya@sweetmedical.com', rol: 'paciente' });
const userCarolina = await upsert(UsuarioModel, { nombreUsuario: 'carolina' }, { password: '1234', email: 'carolina@sweetmedical.com', rol: 'paciente' });
const userBruno = await upsert(UsuarioModel, { nombreUsuario: 'bruno' }, { password: '1234', email: 'bruno@sweetmedical.com', rol: 'paciente' });
const userTevez = await upsert(UsuarioModel, { nombreUsuario: 'tevez' }, { password: '1234', email: 'tevez@sweetmedical.com', rol: 'paciente' });
const userLucas = await upsert(UsuarioModel, { nombreUsuario: 'lucas' }, { password: '1234', email: 'lucas@sweetmedical.com', rol: 'paciente' });
const userEsteban = await upsert(UsuarioModel, { nombreUsuario: 'esteban' }, { password: '1234', email: 'esteban@sweetmedical.com', rol: 'paciente' });

const userHouse = await upsert(UsuarioModel, { nombreUsuario: 'dhouse' }, { password: '1234', email: 'house@sweetmedical.com', rol: 'medico' });
const userGray = await upsert(UsuarioModel, { nombreUsuario: 'dgray' }, { password: '1234', email: 'gray@sweetmedical.com', rol: 'medico' });
const userStrange = await upsert(UsuarioModel, { nombreUsuario: 'dstrange' }, { password: '1234', email: 'strange@sweetmedical.com', rol: 'medico' });

// ---------------------------------------------------------------------------
// Especialidades y prácticas
// ---------------------------------------------------------------------------

const cardio = await upsert(EspecialidadModel, { nombre: 'Cardiologia' }, { duracionTurnoEnMins: 20, costoConsulta: 25000 });
const pediatria = await upsert(EspecialidadModel, { nombre: 'Pediatria' }, { duracionTurnoEnMins: 25, costoConsulta: 20000 });
const dermatologia = await upsert(EspecialidadModel, { nombre: 'Dermatologia' }, { duracionTurnoEnMins: 15, costoConsulta: 22000 });

const labSang = await upsert(PracticaModel, { codigo: 'LAB-SANG' }, { nombre: 'Extracción para análisis de sangre', duracionTurnoEnMins: 15, costo: 12000 });
const oftControl = await upsert(PracticaModel, { codigo: 'OFT-CONTROL' }, { nombre: 'Control oftalmológico', duracionTurnoEnMins: 25, costo: 10000 });
const odontoClean = await upsert(PracticaModel, { codigo: 'ODONTO-CLEAN' }, { nombre: 'Limpieza dental', duracionTurnoEnMins: 45, costo: 25000 });

const sedeCentro = await upsert(SedeModel, { nombre: 'Sede Centro' }, { direccion: 'Av. Siempreviva 123' });
const sedeNorte = await upsert(SedeModel, { nombre: 'Sede Norte' }, { direccion: 'Calle Falsa 456' });

// ---------------------------------------------------------------------------
// Planes y obras sociales
// ---------------------------------------------------------------------------

// Básico: cardio PARCIAL 30%, pediatría PARCIAL 50%, labSang TOTAL (gratis),
// oftControl PARCIAL 40%. Dermatología y odontoClean NO están cubiertas =>
// NO_CUBIERTA (el paciente paga el costo completo). Sirve para mostrar los tres
// niveles de cobertura en la búsqueda.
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

// Premium: cardio y pediatría TOTAL (gratis), dermatología PARCIAL 80%,
// labSang y oftControl TOTAL, odontoClean PARCIAL 60%.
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

// ---------------------------------------------------------------------------
// Médicos y sus disponibilidades
// ---------------------------------------------------------------------------

const fechasTurnosHoy = turnosDeHoy(3);
const disponibilidadHoy = {
  diaSemana: fechasTurnosHoy[0].getUTCDay(),
  horaDesde: horaUtc(fechasTurnosHoy[0]),
  horaHasta: horaUtc(new Date(fechasTurnosHoy[fechasTurnosHoy.length - 1].getTime() + 60 * 60 * 1000)),
};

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
  usuario: userStrange._id,
  nombre: 'Dr. Strange',
  especialidades: [cardio._id],
  practicas: [],
  sedes: [sedeCentro._id],
  disponibilidades: [
    { diaSemana: DiaSemana.VIERNES, horaDesde: '10:00', horaHasta: '16:00', sede: sedeCentro._id, especialidad: cardio._id, practica: null },
  ],
});

// ---------------------------------------------------------------------------
// Pacientes (todos con usuario; cobertura consistente con la obra social)
// ---------------------------------------------------------------------------

// Leo Messi: OSDE / Básico -> cardio PARCIAL 30% (paga 17.500), pediatría PARCIAL 50%.
// Es el paciente principal de la demo del ciclo de vida del turno.
await upsert(PacienteModel, { dni: '35123456' }, {
  usuario: userMessi._id,
  nombre: 'Leo Messi',
  fechaNacimiento: new Date('1995-04-12'),
  obraSocial: osdeOS._id,
  plan: planBasico._id,
});

// Carolina: Galeno / Premium.
await upsert(PacienteModel, { dni: '35923446' }, {
  usuario: userCarolina._id,
  nombre: 'Carolina Lorenzini',
  fechaNacimiento: new Date('1980-04-12'),
  obraSocial: galenoOS._id,
  plan: planPremium._id,
});

// Bruno: SIN obra social ni plan (a propósito). Sirve para demostrar el caso
// NO_CUBIERTA por ausencia de cobertura: en la búsqueda paga el costo completo.
await upsert(PacienteModel, { dni: '40111222' }, {
  usuario: userBruno._id,
  nombre: 'Bruno Hernandez',
  fechaNacimiento: new Date('1990-01-01'),
});

// Anya: OSDE / Básico.
await upsert(PacienteModel, { dni: '40111223' }, {
  usuario: userAnya._id,
  nombre: 'Anya Taylor',
  fechaNacimiento: new Date('1992-03-15'),
  obraSocial: osdeOS._id,
  plan: planBasico._id,
});

// Carlos Tevez: OSDE / Premium -> cardio y pediatría gratis (TOTAL).
await upsert(PacienteModel, { dni: '40111224' }, {
  usuario: userTevez._id,
  nombre: 'Carlos Tevez',
  fechaNacimiento: new Date('1985-07-22'),
  obraSocial: osdeOS._id,
  plan: planPremium._id,
});

// Lucas: Luis Pasteur / Básico (misma cobertura que Básico de OSDE, otra OS).
await upsert(PacienteModel, { dni: '40111225' }, {
  usuario: userLucas._id,
  nombre: 'Lucas Rodriguez',
  fechaNacimiento: new Date('1988-11-05'),
  obraSocial: pasteurOS._id,
  plan: planBasico._id,
});

// Esteban: Galeno / Premium.
await upsert(PacienteModel, { dni: '40111226' }, {
  usuario: userEsteban._id,
  nombre: 'Esteban LaFuente',
  fechaNacimiento: new Date('1980-02-14'),
  obraSocial: galenoOS._id,
  plan: planPremium._id,
});

// ---------------------------------------------------------------------------
// Turnos de demostración
// ---------------------------------------------------------------------------

const medicoHouse = await MedicoModel.findOne({ matricula: '12345' }).exec();
const medicoGray = await MedicoModel.findOne({ matricula: '12346' }).exec();
const pacienteMessi = await PacienteModel.findOne({ dni: '35123456' }).exec();
const pacienteAnya = await PacienteModel.findOne({ dni: '40111223' }).exec();

// Mapea el plan (ObjectId) de un paciente al documento de plan correspondiente,
// para poder calcular el costo consistente con su cobertura.
const planesPorId = new Map([
  [String(planBasico._id), planBasico],
  [String(planPremium._id), planPremium],
]);
function planDe(paciente) {
  return paciente?.plan ? planesPorId.get(String(paciente.plan)) ?? null : null;
}

// Crea (upsert) un turno calculando el costo según el plan del paciente y
// generando un historial de estados coherente.
async function crearTurno({ medico, paciente, fechaHora, especialidad = null, practica = null, estado, sede = sedeCentro._id, motivo = '', usuario = userAdmin._id }) {
  const costo = costoParaPaciente(planDe(paciente), { especialidad, practica });
  return upsert(TurnoModel, { medico: medico._id, paciente: paciente._id, fechaHora }, {
    medico: medico._id,
    paciente: paciente._id,
    fechaHora,
    especialidad: especialidad?._id ?? null,
    practica: practica?._id ?? null,
    estado,
    costo,
    sede,
    historialEstados: historial(estado, { motivo, usuario, fechaFinal: fechaHora }),
  });
}

// --- Escenario BORDER: turno a ~45 min. El sistema NO permite cancelarlo ni
// reprogramarlo (regla de menos de 1 hora de anticipación -> 422). ---
const turnoBorde = await crearTurno({
  medico: medicoHouse,
  paciente: pacienteMessi,
  fechaHora: enMinutos(45),
  especialidad: cardio,
  estado: EstadoTurno.RESERVADO,
  usuario: userMessi._id,
});

// --- Escenario: turno a ~2 h. SÍ se puede cancelar (indicando motivo). ---
const turnoCancelable = await crearTurno({
  medico: medicoHouse,
  paciente: pacienteMessi,
  fechaHora: enMinutos(150),
  especialidad: cardio,
  estado: EstadoTurno.RESERVADO,
  usuario: userMessi._id,
});

// --- Escenario: turno a ~3 h. SÍ se puede cambiar a otro slot libre del mismo
// médico (la franja LUNES/hoy de cardio de House tiene slots libres). ---
const turnoReprogramable = await crearTurno({
  medico: medicoHouse,
  paciente: pacienteMessi,
  fechaHora: enMinutos(190),
  especialidad: cardio,
  estado: EstadoTurno.RESERVADO,
  usuario: userMessi._id,
});

// --- Escenario: turno CONFIRMADO ~2 h en el pasado (dentro de 48 h). El médico
// puede marcarlo como REALIZADO. ---
const turnoParaRealizar = await crearTurno({
  medico: medicoHouse,
  paciente: pacienteMessi,
  fechaHora: enMinutos(-120),
  especialidad: cardio,
  estado: EstadoTurno.CONFIRMADO,
  usuario: userHouse._id,
});

// --- Historial de turnos de Leo Messi: uno CANCELADO y uno REALIZADO. ---
const turnoCancelado = await crearTurno({
  medico: medicoHouse,
  paciente: pacienteMessi,
  fechaHora: enMinutos(-60 * 24 * 7), // hace una semana
  especialidad: pediatria,
  estado: EstadoTurno.CANCELADO,
  motivo: 'El paciente no pudo asistir',
  usuario: userMessi._id,
});

await crearTurno({
  medico: medicoHouse,
  paciente: pacienteMessi,
  fechaHora: enMinutos(-60 * 24 * 3), // hace tres días
  especialidad: cardio,
  estado: EstadoTurno.REALIZADO,
  usuario: userHouse._id,
});

// --- Recordatorio: turno CONFIRMADO próximo (LUNES 10:00 cardio House). ---
const turnoRecordatorio = await crearTurno({
  medico: medicoHouse,
  paciente: pacienteMessi,
  fechaHora: proximaFechaTurno(DiaSemana.LUNES, '10:00'),
  especialidad: cardio,
  estado: EstadoTurno.CONFIRMADO,
  usuario: userHouse._id,
});

// --- Turno de Anya con Dra. Gray (dermatología). Anya es Básico => dermatología
// NO_CUBIERTA: paga el costo completo. Muestra la cobertura en un turno reservado. ---
const turnoAnyaGray = await crearTurno({
  medico: medicoGray,
  paciente: pacienteAnya,
  fechaHora: proximaFechaTurno(DiaSemana.MARTES, '10:00'),
  especialidad: dermatologia,
  estado: EstadoTurno.RESERVADO,
  usuario: userAnya._id,
});

// ---------------------------------------------------------------------------
// Notificaciones (ligadas a turnos reales del ciclo de vida)
// ---------------------------------------------------------------------------

async function notif({ destinatario, remitente = null, mensaje, turno = null, leida = false, diaVisible = null }) {
  return upsert(NotificacionModel, { destinatario, mensaje }, {
    destinatario,
    remitente,
    mensaje,
    turno,
    leida,
    fechaHoraLeida: leida ? new Date() : null,
    diaVisible,
  });
}

// Reserva -> se notifica al médico indicando paciente y servicio.
await notif({
  destinatario: userHouse._id,
  remitente: userMessi._id,
  mensaje: 'Nuevo turno reservado por Leo Messi (Cardiología)',
  turno: turnoCancelable._id,
  leida: false,
});

// Confirmación -> se notifica al paciente.
await notif({
  destinatario: userMessi._id,
  remitente: userHouse._id,
  mensaje: 'Tu turno de Cardiología fue confirmado por Dr. House',
  turno: turnoRecordatorio._id,
  leida: false,
});

// Cancelación -> se notifica a la contraparte (paciente canceló -> avisa al médico).
await notif({
  destinatario: userHouse._id,
  remitente: userMessi._id,
  mensaje: 'Leo Messi canceló su turno de Pediatría',
  turno: turnoCancelado._id,
  leida: true,
});

// Modificación por el médico -> se notifica al paciente para que decida.
await notif({
  destinatario: userMessi._id,
  remitente: userHouse._id,
  mensaje: 'Dr. House propuso una nueva fecha para tu turno de Cardiología',
  turno: turnoReprogramable._id,
  leida: false,
});

// Recordatorio del día previo (visible ahora para la demo), ligado al turno.
await notif({
  destinatario: userMessi._id,
  remitente: userHouse._id,
  mensaje: 'Recordatorio: tenés un turno de Cardiología mañana con Dr. House',
  turno: turnoRecordatorio._id,
  leida: false,
  diaVisible: new Date(),
});

// Reserva de Anya con Dra. Gray -> notifica a la médica.
await notif({
  destinatario: userGray._id,
  remitente: userAnya._id,
  mensaje: 'Nuevo turno reservado por Anya Taylor (Dermatología)',
  turno: turnoAnyaGray._id,
  leida: false,
});

// Notificación de sistema (recordatorio general del día, sin turno puntual).
await notif({
  destinatario: userHouse._id,
  remitente: userAdmin._id,
  mensaje: 'Recordatorio: tenés consultas pendientes hoy en Sede Centro',
  leida: false,
});

// Referencia al turno borde para no dejar variable sin uso y documentar el caso.
console.log(`Turno borde (no cancelable) creado para ${horaUtc(turnoBorde.fechaHora)} UTC.`);
console.log(`Turno pendiente de realizar: ${horaUtc(turnoParaRealizar.fechaHora)} UTC.`);

console.log('Seed unificado completado.');
await disconnectMongo();
process.exit(0);
