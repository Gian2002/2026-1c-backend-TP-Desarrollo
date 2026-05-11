import express from 'express';
import HealthcheckController from '../controller/healthcheckController.js';

const healthcheckController = HealthcheckController.instance();

const router = express.Router();

const asyncHandler = fn => (req, res, next) => {
  Promise.resolve(fn(req, res)).catch(next);
};

router.route("/")
    .get(asyncHandler((req, res) => healthcheckController.checkHealth(req, res)));

export default router;