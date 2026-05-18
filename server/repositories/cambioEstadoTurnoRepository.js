import mongoose from 'mongoose';
import { CambioEstadoTurnoModel } from '../domain/schemas/CambioEstadoTurnoSchema.js';

function idOf(value) {
  if (value === null || value === undefined) return value;
  if (value instanceof mongoose.Types.ObjectId || typeof value === 'string') return value;
  return value._id ?? value.id ?? value;
}

class CambioEstadoTurnoRepository {

  crear(cambio) {
    return CambioEstadoTurnoModel.create({
      fechaHoraIngreso: cambio.fechaHoraIngreso ?? new Date(),
      estado: cambio.estado,
      motivo: cambio.motivo ?? '',
      usuario: idOf(cambio.usuario) ?? null,
      turno: idOf(cambio.turno) ?? null,
    });
  }

  static _instance;

  static instance() {
    this._instance ||= new this();
    return this._instance;
  }
}

export default CambioEstadoTurnoRepository;
