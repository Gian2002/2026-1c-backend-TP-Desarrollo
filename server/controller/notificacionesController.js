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
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        return this.notificacionesService
            .obtenerNotificacionesPorUsuarioId(req.params.id, page, limit)
            .then(result => res.status(200).json({
                data: result.data.map(notificacionDTO),
                pagination: { totalPages: result.totalPages, totalItems: result.totalItems, page, limit }
            }));
    }

    obtenerNotificacionesNuevas(req, res) {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        return this.notificacionesService
            .obtenerNotificacionesNuevasPorUsuarioId(req.params.id, page, limit)
            .then(result => res.status(200).json({
                data: result.data.map(notificacionDTO),
                pagination: { totalPages: result.totalPages, totalItems: result.totalItems, page, limit }
            }));
    }

    obtenerNotificacionesLeidas(req, res) {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        return this.notificacionesService
            .obtenerNotificacionesLeidasPorUsuarioId(req.params.id, page, limit)
            .then(result => res.status(200).json({
                data: result.data.map(notificacionDTO),
                pagination: { totalPages: result.totalPages, totalItems: result.totalItems, page, limit }
            }));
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