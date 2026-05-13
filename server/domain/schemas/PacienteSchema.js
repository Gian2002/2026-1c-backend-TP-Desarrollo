import mongoose from 'mongoose';

const pacienteSchema = new mongoose.Schema({
  usuario: { type: mongoose.Schema.Types.ObjectId, ref: 'Usuario', default: null },
  nombre: { type: String, required: true },
  dni: { type: String, required: true, unique: true },
  fechaNacimiento: { type: Date, required: true },
  obraSocial: { type: mongoose.Schema.Types.ObjectId, ref: 'ObraSocial', default: null },
  plan: { type: mongoose.Schema.Types.ObjectId, ref: 'Plan', default: null },
}, {
  collection: 'pacientes',
  toJSON: {
    virtuals: true,
    versionKey: false,
    transform: (_doc, ret) => {
      if (ret._id) {
        ret.id = ret._id.toString();
        delete ret._id;
      }
      return ret;
    },
  },
});

export const PacienteModel = mongoose.model('Paciente', pacienteSchema);
