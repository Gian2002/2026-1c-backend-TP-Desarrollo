import HealthcheckService from '../service/healthcheckService.js';

class HealthcheckController {
    static _instance;

    constructor({
        healthcheckService = HealthcheckService.instance()
    } = {}) {
        this.healthcheckService = healthcheckService;
    }

    checkHealth(req, res) {
        return this.healthcheckService.checkHealth()
            .then(healthStatus => res.status(200).json(healthStatus));
    }

    static instance() {
        this._instance ||= new this();
        return this._instance;
    }
}

export default HealthcheckController;