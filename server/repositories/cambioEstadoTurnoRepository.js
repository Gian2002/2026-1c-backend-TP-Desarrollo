import CambioEstadoTurno from '../domain/models/CambioEstadoTurno.js';

class CambioEstadoTurnoRepository {

    constructor() {
        this.cambios = [];
    }

    crear(cambio) {
        return new Promise((resolve) => {
            setTimeout(() => {
                const nuevo = new CambioEstadoTurno(
                    cambio.fechaHoraIngreso,
                    cambio.estado,
                    cambio.turno,
                    cambio.usuario,
                    cambio.motivo
                );

                this.cambios.push(nuevo);

                 console.log(
                `[CambioEstadoTurnoRepository] Cambio guardado. Total registros: ${this.cambios.length}`
                );
                resolve(nuevo);
            }, 200);
        });
    }

    buscarPorTurnoId(turnoId) {
        return new Promise((resolve) => {
            setTimeout(() => {
                resolve(
                    this.cambios.filter(c =>
                        String(c.turno?.id ?? c.turno) === String(turnoId)
                    )
                );
            }, 200);
        });
    }

    obtenerTodos() {
        return Promise.resolve(this.cambios);
    }

    static _instance;

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default CambioEstadoTurnoRepository;