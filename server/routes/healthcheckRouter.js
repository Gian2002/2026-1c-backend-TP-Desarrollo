import express from 'express';
import HealthcheckController from '../controller/healthcheckController.js';

const healthcheckController = HealthcheckController.instance();

const router = express.Router();

router.route("/")
    .get((req, res) => healthcheckController.checkHealth(req, res));

export default router;