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

    obtenerNotificacionesPorUsuarioId(usuarioId) {
        return this.usuarioRepository.buscarPorId(usuarioId)
            .then(usuario => this.validarUsuario(usuarioId, usuario))
            .then(() => this.notificacionRepository.obtenerPorUsuarioId(usuarioId));
    }

    obtenerNotificacionesNuevasPorUsuarioId(usuarioId) {
        return this.usuarioRepository.buscarPorId(usuarioId)
            .then(usuario => this.validarUsuario(usuarioId, usuario))
            .then(() => this.notificacionRepository.obtenerNuevasPorUsuarioId(usuarioId));
    }

    obtenerNotificacionesLeidasPorUsuarioId(usuarioId) {
        return this.usuarioRepository.buscarPorId(usuarioId)
            .then(usuario => this.validarUsuario(usuarioId, usuario))
            .then(() => this.notificacionRepository.obtenerLeidasPorUsuarioId(usuarioId));
    }

    marcarNotificacionComoLeida(usuarioId, notificacionId) {
        return this.usuarioRepository.buscarPorId(usuarioId)
            .then(usuario => this.validarUsuario(usuarioId, usuario))
            .then(() => this.notificacionRepository.marcarComoLeida(usuarioId, notificacionId))
            .then(notificacion => this.validarNotificacion(usuarioId, notificacionId, notificacion));
    }

    validarUsuario(id, usuario) {
        if (!usuario) {
            throw new ErrorUsuarioNoEncontrado(id);
        }

        return usuario;
    }

    validarNotificacion(usuarioId, notificacionId, notificacion) {
        if (!notificacion) {
            throw new ErrorNotificacionNoEncontrada(notificacionId, usuarioId);
        }

        return notificacion;
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default NotificacionesService;