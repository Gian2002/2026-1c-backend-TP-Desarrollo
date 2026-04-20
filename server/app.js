const express = require('express');
const cors = require('cors');

const router = require('./routes');

const errorHandler = require('./middlewares/errorHandleMiddleware');
const pageNotFoundHandler = require('./middlewares/pageNotFoundMiddleware');

const app = express();

app.use(cors());
app.use(express.json());
app.use(router);

app.use(errorHandler);
app.use(pageNotFoundHandler);

module.exports = app;
