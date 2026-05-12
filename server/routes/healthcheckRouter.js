import express from 'express';
import asyncHandler from '../middlewares/asyncHandler.js';
import { healthcheckController } from '../controller/index.js';

const router = express.Router();

router.route("/")
    .get(asyncHandler((req, res, next) => healthcheckController.checkHealth(req, res, next)));

export default router;