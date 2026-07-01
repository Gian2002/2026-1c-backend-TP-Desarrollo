import 'dotenv/config';
import app from './app.js';
import { connectMongo } from './db/mongoose.js';

const PORT = process.env.PORT || 8080;
const HOST = '0.0.0.0';

await connectMongo();

app.listen(PORT, HOST, () => {
  console.log(`Servidor corriendo en http://${HOST}:${PORT}`);
});