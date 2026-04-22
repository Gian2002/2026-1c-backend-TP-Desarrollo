class HealthcheckService {
    static _instance;

    constructor() {}

    checkHealth() {
        return Promise.resolve({
            status: "Servidor funcionando correctamente",
            timestamp: new Date().toISOString()
        });
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default HealthcheckService;