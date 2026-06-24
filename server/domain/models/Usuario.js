class Usuario {
  
  #id;
  #nombreUsuario;
  #password;
  #email;

  static numId = 1;

  /**
   * @param {string} nombreUsuario
   * @param {string} password
   * @param {string} email
   */
  constructor(nombreUsuario, password, email) {
    /** @type {string} */
    this.#id = String(Usuario.numId);
    /** @type {string} */
    this.#nombreUsuario = nombreUsuario;
    /** @type {string} */
    this.#password = password;
    /** @type {string} */
    this.#email = email;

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

  get email() {
    return this.#email;
  }

  actualizar(data) {
    if (data.nombreUsuario !== undefined) this.#nombreUsuario = data.nombreUsuario;
    if (data.password !== undefined) this.#password = data.password;
    if(data.email !== undefined) this.#email = data.email;
  }

  toJSON() {
    return {
      id: this.#id,
      nombreUsuario: this.#nombreUsuario,
      password: this.#password,
      email: this.#email
    };
  }
}

export default Usuario;
