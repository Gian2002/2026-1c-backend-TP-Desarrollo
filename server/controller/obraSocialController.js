import { obraSocialService } from '../service/index.js';

class obraSocialController {
    static _instance;

    constructor({
        obraSocialService: service = obraSocialService
    } = {}) {
        this.obraSocialService = service;
    }

    obtenerObraSocial(req, res) {
        return this.obraSocialService.obtenerObrasSociales(req.params.id)
            .then(os => res.status(200).json(os));
    }

    obtenerObraSocialPorId(req, res) {
        return this.obraSocialService.obtenerObraSocialPorId(req.params.id)
            .then(os => res.status(200).json(os));
    }

    crearObraSocial(req, res) {
        return this.obraSocialService.crearObraSocial(req.body)
            .then(os => res.status(201).json({
                message: `Obra Social con ese id (${os.id}) creada correctamente`,
                data: os
            }));
    }

    actualizarObraSocialPorId(req, res) {
        return this.obraSocialService.actualizarObraSocialPorId(req.params.id, req.body)
            .then(os => res.status(200).json({
                message:
                    `Obra Social con nombre ${os.nombre} actualizada correctamente`,
                data: os
            }));
    }

    eliminarObraSocialPorId(req, res) {
        return this.obraSocialService.eliminarObraSocialPorId(req.params.id)
            .then(os => res.status(200).json({
                message: `Obra Social: ${os.nombre} eliminada correctamente`,
                data: os
            }));
    }

    agregarPlanAObraSocial(req, res) {
    return this.obraSocialService
        .agregarPlanAObraSocial(req.params.id, req.body.planId)
        .then(os => res.status(200).json({
            message: `Plan agregado correctamente a ${os.nombre}`,
            data: os
        }));
    }

    eliminarPlanDeObraSocial(req, res) {
        return this.obraSocialService
            .eliminarPlanDeObraSocial(req.params.id, req.body.planId)
            .then(os => res.status(200).json({
                message: `Plan eliminado correctamente de ${os.nombre}`,
                data: os
            }));
    }
        static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default obraSocialController;