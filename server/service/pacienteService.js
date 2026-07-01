import PacienteRepository from '../repositories/pacienteRepository.js';
import ObraSocialRepository from '../repositories/obraSocialRepository.js';
import PlanRepository from '../repositories/planRepository.js';
import UsuarioRepository from '../repositories/usuarioRepository.js';
import {
    ErrorPacienteCamposFaltantes,
    ErrorPacienteYaExiste,
    ErrorPacienteNoEncontrado,
    ErrorPacienteSinPermiso
} from '../errors/pacienteErrors.js';
import { ErrorUsuarioNoEncontrado } from '../errors/usuarioErrors.js';
import { nombreSchema, dniSchema, fechaNacimientoSchema } from '../validators/pacienteValidator.js';
import { ErrorPacienteInvalido } from '../errors/pacienteErrors.js';


class PacienteService {
    static _instance;

    constructor({
        pacienteRepository = PacienteRepository.instance(),
        planRepository = PlanRepository.instance(),
        obraSocialRepository = ObraSocialRepository.instance(),
        usuarioRepository = UsuarioRepository.instance(),
        turnoService = null
    } = {}) {
        this.pacienteRepository = pacienteRepository;
        this.obraSocialRepository = obraSocialRepository;
        this.planRepository = planRepository;
        this.usuarioRepository = usuarioRepository;
        this.turnoService = turnoService;
    }

    obtenerPacientes() {
        return this.pacienteRepository.obtenerTodos();
    }

    obtenerPacientePorId(id, usuarioSolicitante) {
        return this.pacienteRepository.buscarPorId(id)
        .then(paciente => {
            this.validarExistencia(id, paciente);

            // Si es paciente, solo puede verse a sí mismo
            if (usuarioSolicitante.rol === 'paciente' && 
                String(paciente.usuario._id) !== String(usuarioSolicitante.id)) {
                throw new ErrorPacienteSinPermiso();
            }
            
            return paciente;
        });
    }

    validarNombre(paciente) {
        if (paciente.nombre !== undefined) {
        const resultado = nombreSchema.safeParse(paciente.nombre);
        if (!resultado.success) throw new ErrorPacienteInvalido(resultado.error.issues);
        }   
    }

    validarDni(paciente) {
        if (paciente.dni !== undefined) {
        const resultado = dniSchema.safeParse(paciente.dni);
        if (!resultado.success) throw new ErrorPacienteInvalido(resultado.error.issues);
        }   
    }

    validarFechaNacimiento(paciente) {
        if (paciente.fechaNacimiento !== undefined) {
        const resultado = fechaNacimientoSchema.safeParse(paciente.fechaNacimiento);
        if (!resultado.success) throw new ErrorPacienteInvalido(resultado.error.issues);
        }   
    }

    crearPaciente(paciente) {

    if (!paciente || !paciente.nombre || !paciente.dni || !paciente.fechaNacimiento || !paciente.usuario) {
        return Promise.reject(new ErrorPacienteCamposFaltantes(paciente));
    }

    this.validarNombre(paciente);
    this.validarDni(paciente);
    this.validarFechaNacimiento(paciente);

    const usuarioId = paciente.usuario?.id ?? paciente.usuario;

    return this.usuarioRepository.buscarPorId(usuarioId)

    .then(usuario => {
        if (!usuario) {
            throw new ErrorUsuarioNoEncontrado(usuarioId);
        }

        return this.pacienteRepository.buscarPorDni(paciente.dni);
    })

    .then(existente => {
        if (existente) {
            throw new ErrorPacienteYaExiste(paciente.dni);
        }

        return this.obraSocialRepository.buscarPorId(paciente.obraSocialId)
            .then(obraSocial => ({ obraSocial }));
    })

    .then(({ obraSocial }) => {

        if (paciente.obraSocialId && !obraSocial) {
            throw new Error("Obra social no encontrada");
        }

        return this.planRepository.buscarPorId(paciente.planId)
            .then(plan => ({ obraSocial, plan }));
    })

    .then(({ obraSocial, plan }) => {

        if (paciente.planId && !plan) {
            throw new Error("Plan no encontrado");
        }

        const pacienteFinal = {
            usuario: paciente.usuario,
            nombre: paciente.nombre,
            dni: paciente.dni,
            fechaNacimiento: paciente.fechaNacimiento,
            obraSocial,
            plan,
            historialEstados: []
        };

        return this.pacienteRepository.crear(pacienteFinal);
    });
    }


    eliminarPacientePorId(id) {
        return this.pacienteRepository.buscarPorId(id).then((paciente) => {
            this.validarExistencia(id, paciente);
            return this.pacienteRepository.eliminarPorId(paciente.id);
        });
    }

   actualizarPacientePorId(id, paciente, usuarioSolicitante) {

    //variables
    let obraSocial = null;
    let plan = null;

    this.validarNombre(paciente);
    this.validarDni(paciente);
    this.validarFechaNacimiento(paciente);

    return this.pacienteRepository.buscarPorId(id)
        .then(existente => {
            this.validarExistencia(id, existente);
            // Solo el propio paciente puede actualizarse
            if (usuarioSolicitante.rol === 'paciente' &&
                String(existente.usuario._id) !== String(usuarioSolicitante.id)) {
                throw new ErrorPacienteSinPermiso();
            }

            return existente;
        })

        //obra social
        .then(() => {
            if (!paciente.obraSocialId) return null;

            return this.obraSocialRepository.buscarPorId(paciente.obraSocialId)
                .then(os => {
                    if (!os) throw new Error("Obra social no encontrada");
                    obraSocial = os;
                });
        })

        //plan
        .then(() => {
            if (!paciente.planId) return null;

            return this.planRepository.buscarPorId(paciente.planId)
                .then(p => {
                    if (!p) throw new Error("Plan no encontrado");
                    plan = p;
                });
        })

        //update final
        .then(() => {
            const pacienteActualizado = {
                usuario: paciente.usuario,
                nombre: paciente.nombre,
                dni: paciente.dni,
                fechaNacimiento: paciente.fechaNacimiento,
                obraSocial,
                plan
            };

            return this.pacienteRepository.actualizarPorId(id, pacienteActualizado);
        })

        //recalcular costos de turnos futuros activos segun el nuevo plan/obra social
        .then(pacienteActualizado => {
            if (!this.turnoService) return pacienteActualizado;
            return this.turnoService
                .recalcularCostosPorPaciente(pacienteActualizado)
                .then(() => pacienteActualizado);
        });
    }

    validarExistencia(id, paciente) {
        if (!paciente) {
            throw new ErrorPacienteNoEncontrado(id);
        }
        return paciente;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }

}

export default PacienteService;