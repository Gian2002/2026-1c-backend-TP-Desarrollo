import PacienteService from './pacienteService.js';
import MedicoService from './medicoService.js';
import TurnoService from './turnoService.js';
import EspecialidadService from './especialidadService.js';
import ObraSocialService from './obraSocialService.js';
import PlanService from './planService.js';
import PracticaService from './practicaService.js';
import SedeService from './sedeService.js';
import UsuarioService from './usuarioService.js';
import NotificacionesService from './notificacionesService.js';
import HealthcheckService from './healthcheckService.js';

export const pacienteService = PacienteService.instance();
export const medicoService = MedicoService.instance();
export const turnoService = TurnoService.instance();
export const especialidadService = EspecialidadService.instance();
export const obraSocialService = ObraSocialService.instance();
export const planService = PlanService.instance();
export const practicaService = PracticaService.instance();
export const sedeService = SedeService.instance();
export const usuarioService = UsuarioService.instance();
export const notificacionesService = NotificacionesService.instance();
export const healthcheckService = HealthcheckService.instance();

// Wiring para evitar dependencia circular en el constructor:
// PacienteService dispara el recalculo de costos de turnos al actualizar obra social/plan.
pacienteService.turnoService = turnoService;
