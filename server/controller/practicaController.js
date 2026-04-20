import PracticaService from '../service/practicaService.js';

class PracticaController {
    static _instance;

    constructor({
        practicaService = PracticaService.instance()
    } = {}) {
        this.practicaService = practicaService;
    }


    obtenerPracticas(req, res) {
        return this.practicaService.obtenerPracticas(req.params.id)
            .then(practicas => res.status(200).json(practicas));
    }

    obtenerPracticaPorId(req, res) {
        return this.practicaService.obtenerPracticaPorId(req.params.id)
            .then(practica => res.status(200).json(practica));
    }

    obtenerPracticaPorCodigo(req, res) {
        return this.practicaService.obtenerPracticaPorCodigo(req.params.codigo)
            .then(practica => res.status(200).json(practica));
    }

    crearPractica(req, res) {
        return this.practicaService.crearPractica(req.body)
            .then(practica => res.status(200).json({
                message: `Practica con codigo ${practica.codigo} creada correctamente`,
                data: practica
            }));
    }

    actualizarPracticaPorId(req, res) {
        return this.practicaService.actualizarPracticaPorId(req.params.id, req.body)
            .then(practica => res.status(200).json({
                message:
                    `Practica con on codigo ${practica.codigo} actualizada correctamente`,
                data: practica
            }));
    }

    eliminarPracticaPorId(req, res) {
        return this.practicaService.eliminarPracticaPorId(req.params.id)
            .then(practica => res.status(200).json({
                message: `Practica con id ${practica.id} eliminada correctamente`,
                data: practica
            }));
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default PracticaController;