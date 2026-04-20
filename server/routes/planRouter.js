const express = require('express');
const PlanController = require('../controller/planController');

const planController = PlanController.instance();

const router = express.Router();

router.route("/")
.get((req,res) => planController.obtenerPlanes(req, res))
.post((req,res) => planController.crearPlan(req,res));

router.route("/:id")
.get((req,res) => planController.obtenerPlanPorId(req, res))
.put((req,res) => planController.actualizarPlanPorId(req,res))
.delete((req, res) => planController.eliminarPlanPorId(req, res));

module.exports = router;