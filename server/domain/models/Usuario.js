class Usuario {
  
  #id;
  #nombreUsuario;
  #password;

  /**
   * @param {string} id
   * @param {string} nombreUsuario
   * @param {string} password
   */
  constructor(id, nombreUsuario, password) {
    /** @type {string} */
    this.#id = id;
    /** @type {string} */
    this.#nombreUsuario = nombreUsuario;
    /** @type {string} */
    this.#password = password;
  }
}

module.exports = Usuario;
module.exports.Usuario = Usuario;
