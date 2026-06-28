import NotificacionRepository from '../repositories/notificacionesRepository.js';
import UsuarioRepository from '../repositories/usuarioRepository.js';
import { ErrorUsuarioNoEncontrado } from '../errors/usuarioErrors.js';
import { ErrorNotificacionNoEncontrada } from '../errors/notificacionErrors.js';

class NotificacionesService {

    static _instance;

    constructor({
        notificacionRepository = NotificacionRepository.instance(),
        usuarioRepository = UsuarioRepository.instance()
    } = {}) {
        this.notificacionRepository = notificacionRepository;
        this.usuarioRepository = usuarioRepository;
    }

    obtenerNotificacionesPorUsuarioId(usuarioId, page = 1, limit = 10) {
        return this.usuarioRepository.buscarPorId(usuarioId)
            .then(usuario => this.validarUsuario(usuarioId, usuario))
            .then(() => this.notificacionRepository.obtenerPorUsuarioId(usuarioId, page, limit));
    }

    obtenerNotificacionesNuevasPorUsuarioId(usuarioId, page = 1, limit = 10) {
        return this.usuarioRepository.buscarPorId(usuarioId)
            .then(usuario => this.validarUsuario(usuarioId, usuario))
            .then(() => this.notificacionRepository.obtenerNuevasPorUsuarioId(usuarioId, page, limit));
    }

    obtenerNotificacionesLeidasPorUsuarioId(usuarioId, page = 1, limit = 10) {
        return this.usuarioRepository.buscarPorId(usuarioId)
            .then(usuario => this.validarUsuario(usuarioId, usuario))
            .then(() => this.notificacionRepository.obtenerLeidasPorUsuarioId(usuarioId, page, limit));
    }

    marcarNotificacionComoLeida(usuarioId, notificacionId) {
        return this.usuarioRepository.buscarPorId(usuarioId)
            .then(usuario => this.validarUsuario(usuarioId, usuario))
            .then(() => this.notificacionRepository.marcarComoLeida(usuarioId, notificacionId))
            .then(notificacion => {
                if (!notificacion) {
                    throw new ErrorNotificacionNoEncontrada(`Notificacion con id ${notificacionId} no encontrada o no pertenece al usuario ${usuarioId}`);
                }
                return notificacion;
            });
    }

    validarUsuario(usuarioId, usuario) {
        if (!usuario) {
            throw new ErrorUsuarioNoEncontrado(`Usuario con id ${usuarioId} no encontrado`);
        }
    }

    validarNotificacion(notificacionId, notificacion, usuarioId) {
        if (!notificacion) {
            throw new ErrorNotificacionNoEncontrada(`Notificacion con id ${notificacionId} no encontrada`);
        }
        if (notificacion.destinatario.id !== usuarioId && notificacion.destinatario._id?.toString() !== usuarioId) {
            throw new ErrorNotificacionNoEncontrada(`Notificacion con id ${notificacionId} no pertenece al usuario ${usuarioId}`);
        }
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default NotificacionesService;