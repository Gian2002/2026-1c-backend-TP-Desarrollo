// Pruebas end-to-end de los 4 casos borde de reprogramación de turno.
// Requisitos previos:
//   1) `npm run seed` (carga datos base: House, Leo Messi, turno futuro)
//   2) `npm start` en otra terminal (server escuchando en 8080)
//   3) Correr este script: `node server/scripts/probarReprogramar.js`
//
// Cada caso resetea su estado de modo que se puedan correr todos juntos.

import 'dotenv/config';
import { connectMongo, disconnectMongo } from '../db/mongoose.js';
import { UsuarioModel } from '../domain/schemas/UsuarioSchema.js';
import { MedicoModel } from '../domain/schemas/MedicoSchema.js';
import { PacienteModel } from '../domain/schemas/PacienteSchema.js';
import { TurnoModel } from '../domain/schemas/TurnoSchema.js';
import { NotificacionModel } from '../domain/schemas/NotificacionSchema.js';

const BASE_URL = 'http://localhost:8080';

function log(titulo) {
  console.log('\n' + '═'.repeat(70));
  console.log(titulo);
  console.log('═'.repeat(70));
}

async function callApi(method, path, body) {
  const opts = { method, headers: { 'Content-Type': 'application/json' } };
  if (body !== undefined) opts.body = JSON.stringify(body);
  const resp = await fetch(BASE_URL + path, opts);
  const text = await resp.text();
  let data;
  try { data = JSON.parse(text); } catch { data = text; }
  return { status: resp.status, data };
}

function proximoDiaSemana(diaSemanaTarget, hh, mm, semanasAdelante = 0) {
  const d = new Date();
  d.setUTCHours(hh, mm, 0, 0);
  const diff = (diaSemanaTarget - d.getUTCDay() + 7) % 7 || 7;
  d.setUTCDate(d.getUTCDate() + diff + (semanasAdelante * 7));
  return d;
}

async function notificacionesDe(usuarioId, contains) {
  const { data } = await callApi('GET', `/usuarios/${usuarioId}/notificaciones`);
  return (Array.isArray(data) ? data : []).filter(n =>
    !contains || n.mensaje?.toLowerCase().includes(contains.toLowerCase())
  );
}

await connectMongo();

// ── Setup: traer todas las entidades que vamos a usar ─────────────────────
const userHouse = await UsuarioModel.findOne({ nombreUsuario: 'dhouse' }).lean();
const userMesi = await UsuarioModel.findOne({ nombreUsuario: 'user12345' }).lean();
const medicoHouse = await MedicoModel.findOne({ matricula: '12345' }).lean();
const pacienteMesi = await PacienteModel.findOne({ dni: '35123456' }).lean();
let turnoSeed = await TurnoModel.findOne({
  medico: medicoHouse._id,
  paciente: pacienteMesi._id,
  estado: 'CONFIRMADO'
}).lean();

if (!userHouse || !userMesi || !medicoHouse || !pacienteMesi || !turnoSeed) {
  console.error('Falta data del seed. Corré `npm run seed` antes.');
  await disconnectMongo();
  process.exit(1);
}

console.log('IDs disponibles:');
console.log('  userHouse:', userHouse._id.toString());
console.log('  userMesi: ', userMesi._id.toString());
console.log('  turnoSeed:', turnoSeed._id.toString(), '→', turnoSeed.fechaHora.toISOString());

const fechaOriginal = turnoSeed.fechaHora;

// Reseteo el turno al estado del seed antes de cada caso.
async function resetTurnoSeed() {
  await TurnoModel.updateOne({ _id: turnoSeed._id }, { fechaHora: fechaOriginal });
}

// ── CASO 1: el médico reprograma → el paciente recibe la notificación ────
log('CASO 1 · Médico reprograma → notifica al paciente');

await resetTurnoSeed();
const notifsPacienteAntes = await notificacionesDe(userMesi._id, 'reprogramación');

const body1 = {
  nuevaFechaHora: proximoDiaSemana(1, 9, 0, 1).toISOString(), // lunes próximo +1 sem, 09:00 UTC
  motivo: 'El médico solicita cambio de horario',
  usuarioId: userHouse._id.toString()
};
console.log('PATCH /turnos/' + turnoSeed._id + '/reprogramar →', body1);
const r1 = await callApi('PATCH', `/turnos/${turnoSeed._id}/reprogramar`, body1);
console.log('Status:', r1.status);
console.log('Body  :', JSON.stringify(r1.data, null, 2).slice(0, 300));

await new Promise(r => setTimeout(r, 300)); // espera persistencia notif
const notifsPacienteDespues = await notificacionesDe(userMesi._id, 'reprogramación');
const nuevas1 = notifsPacienteDespues.length - notifsPacienteAntes.length;
console.log(`Notificaciones nuevas para el PACIENTE (Messi): ${nuevas1}`);
if (nuevas1 > 0) console.log('Mensaje:', notifsPacienteDespues[notifsPacienteDespues.length - 1].mensaje);

// ── CASO 2: el paciente reprograma → el médico recibe la notificación ────
log('CASO 2 · Paciente reprograma → notifica al médico');

await resetTurnoSeed();
const notifsMedicoAntes = await notificacionesDe(userHouse._id, 'reprogramación');

const body2 = {
  nuevaFechaHora: proximoDiaSemana(1, 11, 0, 2).toISOString(), // lunes +2 sem, 11:00 UTC
  motivo: 'No puedo asistir ese día',
  usuarioId: userMesi._id.toString()
};
console.log('PATCH /turnos/' + turnoSeed._id + '/reprogramar →', body2);
const r2 = await callApi('PATCH', `/turnos/${turnoSeed._id}/reprogramar`, body2);
console.log('Status:', r2.status);
console.log('Body  :', JSON.stringify(r2.data, null, 2).slice(0, 300));

await new Promise(r => setTimeout(r, 300));
const notifsMedicoDespues = await notificacionesDe(userHouse._id, 'reprogramación');
const nuevas2 = notifsMedicoDespues.length - notifsMedicoAntes.length;
console.log(`Notificaciones nuevas para el MÉDICO (House): ${nuevas2}`);
if (nuevas2 > 0) console.log('Mensaje:', notifsMedicoDespues[notifsMedicoDespues.length - 1].mensaje);

// ── CASO 3: reprogramar < 1h antes del turno → 422 ───────────────────────
log('CASO 3 · Turno < 1h antes → rechaza con 422');

// Creo un turno cercano (now + 30min) directo en Mongo, salteando la validación
// de disponibilidad. Uso el mismo médico/paciente para mantener el set acotado.
const fechaCercana = new Date(Date.now() + 30 * 60 * 1000);
const turnoCercano = await TurnoModel.create({
  medico: medicoHouse._id,
  paciente: pacienteMesi._id,
  fechaHora: fechaCercana,
  especialidad: medicoHouse.especialidades?.[0],
  sede: medicoHouse.sedes?.[0],
  estado: 'CONFIRMADO',
  costo: 25000,
  historialEstados: []
});
console.log('Turno cercano creado:', turnoCercano._id.toString(), '→', fechaCercana.toISOString());

const body3 = {
  nuevaFechaHora: proximoDiaSemana(1, 9, 0, 1).toISOString(),
  motivo: 'tarde',
  usuarioId: userMesi._id.toString()
};
console.log('PATCH /turnos/' + turnoCercano._id + '/reprogramar →', body3);
const r3 = await callApi('PATCH', `/turnos/${turnoCercano._id}/reprogramar`, body3);
console.log('Status:', r3.status, r3.status === 422 ? '✓ rechazado correctamente' : '✗ se esperaba 422');
console.log('Body  :', JSON.stringify(r3.data));

// Cleanup del turno cercano
await TurnoModel.deleteOne({ _id: turnoCercano._id });

// ── CASO 4: reprogramación correcta — verifica cambio de fechaHora ───────
log('CASO 4 · Reprogramación correcta');

await resetTurnoSeed();
const turnoAntes = await TurnoModel.findById(turnoSeed._id).lean();
console.log('fechaHora antes:', turnoAntes.fechaHora.toISOString());

const nuevaFecha4 = proximoDiaSemana(1, 12, 0, 1); // lunes +1 sem, 12:00 UTC
const body4 = {
  nuevaFechaHora: nuevaFecha4.toISOString(),
  motivo: 'Cambio acordado con el médico',
  usuarioId: userMesi._id.toString()
};
console.log('PATCH /turnos/' + turnoSeed._id + '/reprogramar →', body4);
const r4 = await callApi('PATCH', `/turnos/${turnoSeed._id}/reprogramar`, body4);
console.log('Status:', r4.status);
console.log('Mensaje:', r4.data?.message);

const turnoDespues = await TurnoModel.findById(turnoSeed._id).lean();
console.log('fechaHora después:', turnoDespues.fechaHora.toISOString());
console.log('Cambió correctamente:', turnoDespues.fechaHora.getTime() === nuevaFecha4.getTime() ? '✓' : '✗');

// ── Resumen ──────────────────────────────────────────────────────────────
log('RESUMEN');
const ok = [
  r1.status === 200 && nuevas1 > 0,
  r2.status === 200 && nuevas2 > 0,
  r3.status === 422,
  r4.status === 200 && turnoDespues.fechaHora.getTime() === nuevaFecha4.getTime()
];
['Caso 1', 'Caso 2', 'Caso 3', 'Caso 4'].forEach((c, i) =>
  console.log(`${c}: ${ok[i] ? '✓ OK' : '✗ FAIL'}`)
);

// Restauro al estado original para futuras corridas
await resetTurnoSeed();
await disconnectMongo();
process.exit(ok.every(Boolean) ? 0 : 1);
