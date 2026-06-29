import mongoose from 'mongoose';
import { TurnoModel } from '../domain/schemas/TurnoSchema.js';
import { EstadoTurno } from '../domain/enums/Enums.js';

function idOf(value) {
  return value?._id ?? value?.id ?? value;
}

const POBLAR = [
  { path: 'medico', populate: 'usuario especialidades practicas sedes disponibilidades.sede disponibilidades.especialidad disponibilidades.practica' },
  { path: 'paciente', populate: { path: 'usuario obraSocial plan' } },
  { path: 'practica' },
  { path: 'especialidad' },
  { path: 'sede' },
  { path: 'historialEstados.usuario' },
];

class TurnoRepository {

  obtenerTodos() {
    return TurnoModel.find().populate(POBLAR).exec();
  }

  crear(turno) {
    return TurnoModel.create({
      medico: idOf(turno.medico),
      paciente: idOf(turno.paciente),
      fechaHora: turno.fechaHora,
      practica: idOf(turno.practica) ?? null,
      especialidad: idOf(turno.especialidad) ?? null,
      estado: turno.estado ?? EstadoTurno.RESERVADO,
      sede: idOf(turno.sede) ?? null,
      costo: turno.costo,
      historialEstados: [],
    }).then(doc => TurnoModel.findById(doc._id).populate(POBLAR).exec());
  }

  buscarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return TurnoModel.findById(id).populate(POBLAR).exec();
  }

  actualizarPorId(id, datos) {
    if (!mongoose.isValidObjectId(id) || !datos) return Promise.resolve(null);
    const update = {};
    if (datos.medico !== undefined) update.medico = idOf(datos.medico);
    if (datos.paciente !== undefined) update.paciente = idOf(datos.paciente);
    if (datos.fechaHora !== undefined) update.fechaHora = datos.fechaHora;
    if (datos.practica !== undefined) update.practica = idOf(datos.practica);
    if (datos.especialidad !== undefined) update.especialidad = idOf(datos.especialidad);
    if (datos.estado !== undefined) update.estado = datos.estado;
    if (datos.sede !== undefined) update.sede = idOf(datos.sede);
    if (datos.costo !== undefined) update.costo = datos.costo;
    if (datos.historialEstados !== undefined) {
      update.historialEstados = datos.historialEstados.map(h => ({
        fechaHoraIngreso: h.fechaHoraIngreso,
        estado: h.estado,
        motivo: h.motivo ?? '',
        usuario: idOf(h.usuario) ?? null,
      }));
    }
    return TurnoModel.findByIdAndUpdate(id, update, { returnDocument: 'after' }).populate(POBLAR).exec();
  }

  eliminarPorId(id) {
    if (!mongoose.isValidObjectId(id)) return Promise.resolve(null);
    return TurnoModel.findByIdAndDelete(id).exec();
  }

  buscarPorMedicoYFecha(medicoId, fechaHora) {
    if (!mongoose.isValidObjectId(medicoId)) return Promise.resolve(null);
    return TurnoModel.findOne({
      medico: medicoId,
      fechaHora: new Date(fechaHora),
    }).populate(POBLAR).exec();
  }

  buscarTurnosPorMedicoYDia(medicoId, fecha) {
    if (!mongoose.isValidObjectId(medicoId)) return Promise.resolve([]);
    const inicio = new Date(fecha);
    inicio.setUTCHours(0, 0, 0, 0);
    const fin = new Date(inicio);
    fin.setUTCDate(fin.getUTCDate() + 1);
    return TurnoModel.find({
      medico: medicoId,
      fechaHora: { $gte: inicio, $lt: fin },
      estado: { $ne: EstadoTurno.CANCELADO },
    }).populate(POBLAR).exec();
  }

  buscarPorPaciente(pacienteId, { estados } = {}) {
    if (!mongoose.isValidObjectId(pacienteId)) return Promise.resolve([]);
    const filtro = { paciente: pacienteId };
    if (estados) filtro.estado = { $in: estados };
    return TurnoModel.find(filtro).populate(POBLAR).exec();
  }

  buscarPorUsuario(tipo, usuarioId) {
    if (!mongoose.isValidObjectId(usuarioId)) return Promise.resolve([]);

    const refModel = tipo === 'medico' ? 'Medico' : 'Paciente';
    const refField = tipo;

    const Model = mongoose.model(refModel);
    return Model.find({ usuario: usuarioId }).select('_id').exec()
      .then(entidades => {
        const ids = entidades.map(e => e._id);
        return TurnoModel.find({ [refField]: { $in: ids } }).populate(POBLAR).exec();
      });
  }

  static _instance;

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default TurnoRepository;
