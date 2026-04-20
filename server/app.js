import express from 'express';
import cors from 'cors';
import router from './routes/index.js';
import errorHandler from './middlewares/errorHandleMiddleware.js';
import pageNotFoundHandler from './middlewares/pageNotFoundMiddleware.js';

const app = express();

app.use(cors());
app.use(express.json());

app.get("/v1/healthcheck", (req, res) => {
  res.json({
    status: "ok",
  });
});

app.use(router);

app.use(errorHandler);
app.use(pageNotFoundHandler);

export default app;
