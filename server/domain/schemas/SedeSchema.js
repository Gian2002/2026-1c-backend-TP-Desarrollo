import mongoose from 'mongoose';

const sedeSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  direccion: { type: String, required: true },
}, {
  collection: 'sedes',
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

export const SedeModel = mongoose.model('Sede', sedeSchema);
