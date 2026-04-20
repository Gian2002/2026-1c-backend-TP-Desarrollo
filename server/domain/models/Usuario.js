class Usuario {
  
  #id;
  #nombreUsuario;
  #password;

  static numId = 1;

  /**
   * @param {string} nombreUsuario
   * @param {string} password
   */
  constructor(nombreUsuario, password) {
    /** @type {string} */
    this.#id = String(Usuario.numId);
    /** @type {string} */
    this.#nombreUsuario = nombreUsuario;
    /** @type {string} */
    this.#password = password;

    Usuario.numId++;
  }
}

export default Usuario;
