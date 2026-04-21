import PacientesRepository from './pacientesRepository.js';
import MedicosRepository from './medicoRepository.js';
import TurnoRepository from './turnoRepository.js';
import EspecialidadRepository from './especialidadRepository.js';
import obraSocialRepository from './obraSocialRepository.js';
import PlanRepository from './planRepository.js';
import PracticaRepository from './practicaRepository.js';
import SedeRepository from './sedeRepository.js';

export const pacientesRepository = PacientesRepository.instance();
export const medicosRepository = MedicosRepository.instance();
export const turnoRepository = TurnoRepository.instance();
export const especialidadRepository = EspecialidadRepository.instance();
export const obraSocialesRepository = obraSocialRepository.instance();
export const planRepository = PlanRepository.instance();
export const practicaRepository = PracticaRepository.instance();
export const sedeRepository = SedeRepository.instance();
