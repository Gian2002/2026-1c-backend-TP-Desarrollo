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
import { NivelCobertura, DiaSemana } from '../domain/enums/Enums.js';

await connectMongo();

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
await upsert(ObraSocialModel, { nombre: 'OSDE' }, { planes: [planBasico._id, planPremium._id] });
await upsert(ObraSocialModel, { nombre: 'Luis Pasteur' }, { planes: [planBasico._id] });
await upsert(ObraSocialModel, { nombre: 'Galeno' }, { planes: [planPremium._id] });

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
await upsert(PacienteModel, { dni: '35123456' }, {
  usuario: userPaciente._id,
  nombre: 'Leo Messi',
  fechaNacimiento: new Date('1995-04-12'),
});
await upsert(PacienteModel, { dni: '35923446' }, {
  nombre: 'Carolina Lorenzini',
  fechaNacimiento: new Date('1980-04-12'),
});

console.log('Seed unificado completado.');
await disconnectMongo();
process.exit(0);
