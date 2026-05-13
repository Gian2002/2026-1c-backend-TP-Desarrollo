import mongoose from 'mongoose';

const obraSocialSchema = new mongoose.Schema({
  nombre: { type: String, required: true },
  planes: [{ type: mongoose.Schema.Types.ObjectId, ref: 'Plan' }],
}, {
  collection: 'obrasSociales',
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

export const ObraSocialModel = mongoose.model('ObraSocial', obraSocialSchema);
