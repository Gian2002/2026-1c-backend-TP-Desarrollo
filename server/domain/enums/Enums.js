/**
 * @enum {string}
 */
const EstadoTurno = Object.freeze({
  DISPONIBLE: 'DISPONIBLE',
  RESERVADO: 'RESERVADO',
  CONFIRMADO: 'CONFIRMADO',
  EN_CURSO: 'EN_CURSO',
  CANCELADO: 'CANCELADO',
  REALIZADO: 'REALIZADO',
});

/**
 * @enum {string}
 */
const NivelCobertura = Object.freeze({
  TOTAL: 'TOTAL',
  PARCIAL: 'PARCIAL',
  NO_CUBIERTA: 'NO_CUBIERTA',
});

/**
 * @enum {string}
 */
const DiaSemana = Object.freeze({
  DOMINGO: 0,
  LUNES: 1,
  MARTES: 2,
  MIERCOLES: 3,
  JUEVES: 4,
  VIERNES: 5,
  SABADO: 6,
});

export {
  EstadoTurno,
  NivelCobertura,
  DiaSemana,
};
