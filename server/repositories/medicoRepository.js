import mongoose from 'mongoose';
import { MedicoModel } from '../domain/schemas/MedicoSchema.js';
import { DiaSemana } from '../domain/enums/Enums.js';

function idOf(value) {
  return value?.id ?? value?._id ?? value;
}

function mapDisponibilidad(d) {
  const dia = typeof d.diaSemana === 'number'
    ? d.diaSemana
    : DiaSemana[d.diaSemana];
  return {
    diaSemana: dia,
    horaDesde: d.horaDesde,
    horaHasta: d.horaHasta,
    sede: idOf(d.sede),
    especialidad: idOf(d.especialidad) ?? null,
    practica: idOf(d.practica) ?? null,
  };
}

const POBLAR = 'usuario especialidades practicas sedes disponibilidades.sede disponibilidades.especialidad disponibilidades.practica';

class MedicoRepository {

  obtenerTodos() {
    return MedicoModel.find().populate(POBLAR).exec();
  }

  crear(medico) {
    return MedicoModel.create({
      usuario: idOf(medico.usuario) ?? null,
      matricula: medico.matricula,
      nombre: medico.nombre,
      especialidades: (medico.especialidades ?? []).map(idOf),
      practicas: (medico.practicas ?? []).map(idOf),
      sedes: (medico.sedes ?? []).map(idOf),
      disponibilidades: (medico.disponibilidades ?? []).map(mapDisponibilidad),
    }).then(doc => MedicoModel.findById(doc._id).populate(POBLAR).exec());
  }

  buscarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return MedicoModel.findById(id).populate(POBLAR).exec();
  }

  buscarPorMatricula(matricula) {
    return MedicoModel.findOne({ matricula }).populate(POBLAR).exec();
  }

  buscarPorUsuarioId(usuarioId) {
    if (!mongoose.isValidObjectId(usuarioId)) return Promise.resolve(null);
    return MedicoModel.findOne({ usuario: usuarioId }).populate(POBLAR).exec();
  }

  actualizarPorId(id, datos) {
    if (!mongoose.isValidObjectId(id) || !datos) return Promise.resolve(null);
    const update = {};
    if (datos.usuario !== undefined) update.usuario = idOf(datos.usuario);
    if (datos.matricula !== undefined) update.matricula = datos.matricula;
    if (datos.nombre !== undefined) update.nombre = datos.nombre;
    if (datos.especialidades !== undefined) update.especialidades = datos.especialidades.map(idOf);
    if (datos.practicas !== undefined) update.practicas = datos.practicas.map(idOf);
    if (datos.sedes !== undefined) update.sedes = datos.sedes.map(idOf);
    if (datos.disponibilidades !== undefined) update.disponibilidades = datos.disponibilidades.map(mapDisponibilidad);
    return MedicoModel.findByIdAndUpdate(id, update, { new: true }).populate(POBLAR).exec();
  }

  eliminarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return MedicoModel.findByIdAndDelete(id).exec();
  }

  actualizarDisponibilidadesPorId(id, body) {
    if (!mongoose.isValidObjectId(id) || !body?.disponibilidades) return Promise.resolve(null);
    return MedicoModel.findByIdAndUpdate(
      id,
      { $push: { disponibilidades: { $each: body.disponibilidades.map(mapDisponibilidad) } } },
      { new: true }
    ).populate(POBLAR).exec();
  }

  reemplazarDisponibilidadesPorId(id, body) {
    if (!mongoose.isValidObjectId(id) || !body?.disponibilidades) return Promise.resolve(null);
    return MedicoModel.findByIdAndUpdate(
      id,
      { disponibilidades: body.disponibilidades.map(mapDisponibilidad) },
      { new: true }
    ).populate(POBLAR).exec();
  }

  eliminarDisponibilidadPorMedicoId(id, diaSemana, horaDesde, horaHasta) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    const dia = typeof diaSemana === 'number' ? diaSemana : DiaSemana[diaSemana];
    return MedicoModel.findByIdAndUpdate(
      id,
      { $pull: { disponibilidades: { diaSemana: dia, horaDesde, horaHasta } } },
      { new: true }
    ).populate(POBLAR).exec();
  }

  agregarEspecialidadPorMedicoId(idMedico, especialidad) {
    if (!mongoose.isValidObjectId(idMedico)) return Promise.resolve(null);
    return MedicoModel.findByIdAndUpdate(
      idMedico,
      { $addToSet: { especialidades: idOf(especialidad) } },
      { new: true }
    ).populate(POBLAR).exec();
  }

  eliminarEspecialidadPorMedicoId(idMedico, idEspecialidad) {
    if (!mongoose.isValidObjectId(idMedico)) return Promise.resolve(null);
    return MedicoModel.findByIdAndUpdate(
      idMedico,
      { $pull: { especialidades: idEspecialidad } },
      { new: true }
    ).populate(POBLAR).exec();
  }

  agregarPracticaPorMedicoId(idMedico, practica) {
    if (!mongoose.isValidObjectId(idMedico)) return Promise.resolve(null);
    return MedicoModel.findByIdAndUpdate(
      idMedico,
      { $addToSet: { practicas: idOf(practica) } },
      { new: true }
    ).populate(POBLAR).exec();
  }

  eliminarPracticaPorMedicoId(idMedico, idPractica) {
    if (!mongoose.isValidObjectId(idMedico)) return Promise.resolve(null);
    return MedicoModel.findByIdAndUpdate(
      idMedico,
      { $pull: { practicas: idPractica } },
      { new: true }
    ).populate(POBLAR).exec();
  }

  static _instance;

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default MedicoRepository;
