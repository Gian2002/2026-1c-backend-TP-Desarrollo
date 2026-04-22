import TurnoRepository from '../repositories/turnoRepository.js';
import { medicoService } from './index.js';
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
        turnoRepository = TurnoRepository.instance()
    } = {}) {
        this.turnoRepository = turnoRepository;
    }

    obtenerTurnos() {
        return this.turnoRepository.obtenerTodos();
    }

    obtenerTurnoPorId(id) {
        return this.turnoRepository.buscarPorId(id)
            .then(turno => this.validarExistencia(id, turno));
    }

    crearTurno(turno) {
        if (!turno || !turno.medico || !turno.paciente || !turno.fechaHora) {   
            throw new ErrorTurnoCamposFaltantes(turno);
        }

        return medicoService.obtenerMedicoPorId(turno.medico)
            .then(medico => {
                const medicoData = medico.toJSON ? medico.toJSON() : medico;
                console.log('medicoData.disponibilidades:', medicoData.disponibilidades);
                const fechaTurno = new Date(turno.fechaHora);
                const diasSemana = [
                    DiaSemana.DOMINGO,
                    DiaSemana.LUNES,
                    DiaSemana.MARTES,
                    DiaSemana.MIERCOLES,
                    DiaSemana.JUEVES,
                    DiaSemana.VIERNES,
                    DiaSemana.SABADO
                ];
                const diaSemana = diasSemana[fechaTurno.getDay()];
                const horaTurno = fechaTurno.getHours() * 60 + fechaTurno.getMinutes();

                const tieneDisponibilidad = medicoData.disponibilidades.some(d => {
                    const disp = d.toJSON ? d.toJSON() : d;
                    const horaDesde = parseInt(disp.horaDesde.split(':')[0]) * 60 + parseInt(disp.horaDesde.split(':')[1]);
                    const horaHasta = parseInt(disp.horaHasta.split(':')[0]) * 60 + parseInt(disp.horaHasta.split(':')[1]);
                    return disp.diaSemana === diaSemana &&
                        horaTurno >= horaDesde &&
                        horaTurno <= horaHasta;
                });

                if (!tieneDisponibilidad) {
                    throw new ErrorTurnoSinDisponibilidad(turno.fechaHora);
                }

                return this.turnoRepository.buscarPorMedicoYFecha(turno.medico, turno.fechaHora);
            })
            .then(existente => {
                if (existente) {
                    throw new ErrorTurnoYaExiste(turno.fechaHora);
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