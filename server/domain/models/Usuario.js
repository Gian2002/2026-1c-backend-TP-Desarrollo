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

  get id() {
    return this.#id;
  }

  get nombreUsuario() {
    return this.#nombreUsuario;
  }

  get password() {
    return this.#password;
  }

  actualizar(data) {
    if (data.nombreUsuario !== undefined) this.#nombreUsuario = data.nombreUsuario;
    if (data.password !== undefined) this.#password = data.password;
  }

  toJSON() {
    return {
      id: this.#id,
      nombreUsuario: this.#nombreUsuario,
      password: this.#password
    };
  }
}

export default Usuario;
