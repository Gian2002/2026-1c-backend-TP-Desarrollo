import { notificacionesService } from '../service/index.js';
import { notificacionDTO } from '../dtos/notificacionDTO.js';

class NotificacionesController {

    static _instance;
    
    constructor({
        notificacionesService: service = notificacionesService
    } = {}) {
        this.notificacionesService = service;
    }

    obtenerNotificaciones(req, res) {
        return this.notificacionesService
            .obtenerNotificacionesPorUsuarioId(req.params.id)
            .then(notificaciones => res.status(200).json(notificaciones.map(notificacionDTO)));
    }

    obtenerNotificacionesNuevas(req, res) {
        return this.notificacionesService
            .obtenerNotificacionesNuevasPorUsuarioId(req.params.id)
            .then(notificaciones => res.status(200).json(notificaciones.map(notificacionDTO)));
    }

    obtenerNotificacionesLeidas(req, res) {
        return this.notificacionesService
            .obtenerNotificacionesLeidasPorUsuarioId(req.params.id)
            .then(notificaciones => res.status(200).json(notificaciones.map(notificacionDTO)));
    }

    marcarNotificacionComoLeida(req, res) {
        return this.notificacionesService
            .marcarNotificacionComoLeida(req.params.id, req.params.notificacionId)
            .then(notificacion => res.status(200).json({
                message: `Notificacion con id ${notificacion.id} marcada como leida`,
                data: notificacionDTO(notificacion)
            }));
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default NotificacionesController;