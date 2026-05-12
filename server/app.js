import express from 'express';
import cors from 'cors';
import router from './routes/index.js';
import errorHandler from './middlewares/errorHandleMiddleware.js';
import pageNotFoundHandler from './middlewares/pageNotFoundMiddleware.js';

const app = express();

app.use(express.json());
app.use(cors());
app.use(router);
app.use(pageNotFoundHandler);
app.use(errorHandler);



export default app;
