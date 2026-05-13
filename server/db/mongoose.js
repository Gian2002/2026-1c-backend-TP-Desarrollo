import mongoose from 'mongoose';

export async function connectMongo() {
  const uri = process.env.MONGO_URI;
  if (!uri) {
    throw new Error('MONGO_URI no está definido. Revisá el archivo .env.');
  }
  await mongoose.connect(uri);
  console.log(`Conectado a MongoDB: ${uri}`);
}

export async function disconnectMongo() {
  await mongoose.disconnect();
}
