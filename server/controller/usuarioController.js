import { usuarioService } from '../service/index.js';
import { usuarioDTO } from '../dtos/usuarioDTO.js';

class UsuarioController {

    static _instance;

    constructor({
        usuarioService: service = usuarioService
    } = {}) {
        this.usuarioService = service;
    }

    obtenerUsuarios(req, res) {
        return this.usuarioService.obtenerUsuarios()
            .then(usuarios => res.status(200).json(usuarios.map(usuarioDTO)));
    }

    obtenerUsuarioPorId(req, res) {
        return this.usuarioService.obtenerUsuarioPorId(req.params.id, req.user)
            .then(usuario => res.status(200).json(usuarioDTO(usuario)));
    }

    obtenerPerfilPorUsuario(req, res) {
        return this.usuarioService.obtenerPerfilPorUsuario(req.params.id, req.query.rol)
            .then(perfil => res.status(200).json(perfil));
    }

    crearUsuario(req, res) {
        return this.usuarioService.crearUsuario(req.body)
            .then(usuario => res.status(201).json({
                message: `Usuario ${usuario.toJSON().nombreUsuario} creado correctamente`,
                data: usuarioDTO(usuario)
            }));
    }

    actualizarUsuarioPorId(req, res) {
        return this.usuarioService
            .actualizarUsuarioPorId(req.params.id, req.body, req.user)
            .then(usuario => res.status(200).json({
                message: `Usuario con id ${usuario.id} actualizado correctamente`,
                data: usuarioDTO(usuario)
            }));
    }

    eliminarUsuarioPorId(req, res) {
        return this.usuarioService
            .eliminarUsuarioPorId(req.params.id)
            .then(usuario => res.status(200).json({
                message: `Usuario con id ${usuario.id} eliminado correctamente`,
                data: usuarioDTO(usuario)
            }));
    }

    login(req, res) {
    const { email, password } = req.body;
    return this.usuarioService.login(email, password)
        .then(({ token }) => res.status(200).json({ token }));
    }
    
    static instance() {
        this._instance ||= new this();

        return this._instance;
    }
}

export default UsuarioController;
