import mongoose from 'mongoose';

const practicaSchema = new mongoose.Schema({
  codigo: { type: String, required: true, unique: true },
  nombre: { type: String, required: true },
  duracionTurnoEnMins: { type: Number, required: true },
  costo: { type: Number, required: true },
}, {
  collection: 'practicas',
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

export const PracticaModel = mongoose.model('Practica', practicaSchema);
