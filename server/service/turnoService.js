import TurnoRepository from '../repositories/turnoRepository.js';
import { medicoService, sedeService, pacienteService, practicaService } from './index.js';
import { DiaSemana } from '../domain/enums/Enums.js';
import {
    ErrorTurnoCamposFaltantes,
    ErrorTurnoYaExiste,
    ErrorTurnoNoEncontrado,
    ErrorTurnoCancelacionInvalida,
    ErrorTurnoSinDisponibilidad
} from '../errors/turnoErrors.js';

class TurnoService{
    static _instance;
    
    constructor({
        turnoRepository = TurnoRepository.instance(),
        medicoService = MedicoService.instance()
    } = {}) {
        this.turnoRepository = turnoRepository;
        this.medicoService = medicoService;
    }

    obtenerTurnos() {
        return this.turnoRepository.obtenerTodos();
    }

    obtenerTurnoPorId(id) {
        return this.turnoRepository.buscarPorId(id)
            .then(turno => this.validarExistencia(id, turno));
    }

    crearTurno(turno) {

        if (!turno || !turno.medico || !turno.paciente || !turno.fechaHora || !turno.practica || !turno.sede || !turno.costo) {   
            throw new ErrorTurnoCamposFaltantes(turno);
        }

        let validaciones = [
            medicoService.obtenerMedicoPorId(turno.medico),
            sedeService.obtenerSedePorId(turno.sede),
            pacienteService.obtenerPacientePorId(turno.paciente),
            practicaService.obtenerPracticaPorId(turno.practica)
        ];

        return Promise.all(validaciones)
            .then(([medico, sede, paciente, practica]) => {
                
                return this.turnoRepository.buscarPorMedicoYFecha(turno.medico, turno.fechaHora)
                    .then(existente => {
                        if (existente) {
                            throw new ErrorTurnoYaExiste(turno.fechaHora);
                        }
                        return medico;
                    });
            })
            .then(medico => {
                
                const fechaTurno = new Date(turno.fechaHora);
                const diaSemana = fechaTurno.getDay();
                const horaTurno = fechaTurno.getHours() * 60 + fechaTurno.getMinutes();
                const tieneDisponibilidad = medico.disponibilidades.some(d => {
                    const horaDesde = parseInt(d.toJSON().horaDesde.split(':')[0]) * 60 + parseInt(d.toJSON().horaDesde.split(':')[1]);
                    const horaHasta = parseInt(d.toJSON().horaHasta.split(':')[0]) * 60 + parseInt(d.toJSON().horaHasta.split(':')[1]);
                    return d.toJSON().diaSemana === diaSemana &&
                        horaTurno >= horaDesde &&
                        horaTurno <= horaHasta;
                });

                if (!tieneDisponibilidad) {
                    throw new ErrorTurnoSinDisponibilidad(turno.fechaHora);
                }

                return this.turnoRepository.crear(turno);
            });
    }

    eliminarTurnoPorId(id) {
        return this.turnoRepository.buscarPorId(id).then((turno) => {
            this.validarExistencia(id, turno);
            return this.turnoRepository.eliminarPorId(turno.id);
        });
    }
    
    cancelarTurnoPorId(id) {
        return this.turnoRepository.buscarPorId(id).then((turno) => {
            this.validarExistencia(id, turno);

            const fechaAhora = new Date();
            const fechaTurno = new Date(turno.fechaHora);
            const diferenciaHoraria = (fechaTurno - fechaAhora) / (1000 * 60 * 60);

            if(diferenciaHoraria < 1){
                throw new ErrorTurnoCancelacionInvalida();
            }

            return this.turnoRepository.cancelarPorId(turno.id);
        });
    }

    validarExistencia(id, turno) {
        if (!turno) {
            throw new ErrorTurnoNoEncontrado(id);
        }
        return turno;
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default TurnoService;