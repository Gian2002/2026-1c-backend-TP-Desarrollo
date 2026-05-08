import { usuarioService } from '../service/index.js';

class UsuarioController {

    static _instance;

    constructor({
        usuarioService: service = usuarioService
    } = {}) {
        this.usuarioService = service;
    }

    obtenerUsuarios(req, res) {
        return this.usuarioService.obtenerUsuarios()
            .then(usuarios => res.status(200).json(usuarios));
    }

    obtenerUsuarioPorId(req, res) {
        return this.usuarioService.obtenerUsuarioPorId(req.params.id)
            .then(usuario => res.status(200).json(usuario));
    }

    crearUsuario(req, res) {
        return this.usuarioService.crearUsuario(req.body)
            .then(usuario => res.status(201).json({
                message: `Usuario ${usuario.toJSON().nombreUsuario} creado correctamente`,
                data: usuario
            }));
    }

    actualizarUsuarioPorId(req, res) {
        return this.usuarioService
            .actualizarUsuarioPorId(req.params.id, req.body)
            .then(usuario => res.status(200).json({
                message: `Usuario con id ${usuario.id} actualizado correctamente`,
                data: usuario
            }));
    }

    eliminarUsuarioPorId(req, res) {
        return this.usuarioService
            .eliminarUsuarioPorId(req.params.id)
            .then(usuario => res.status(200).json({
                message: `Usuario con id ${usuario.id} eliminado correctamente`,
                data: usuario
            }));
    }

    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default UsuarioController;