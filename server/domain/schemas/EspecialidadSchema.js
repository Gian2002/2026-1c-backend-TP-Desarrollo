import mongoose from 'mongoose';

const especialidadSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  duracionTurnoEnMins: { type: Number, required: true },
  costoConsulta: { type: Number, required: true },
}, {
  collection: 'especialidades',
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

export const EspecialidadModel = mongoose.model('Especialidad', especialidadSchema);
