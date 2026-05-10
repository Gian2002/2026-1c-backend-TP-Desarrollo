import { healthcheckService } from '../service/index.js';

class HealthcheckController {
    static _instance;

    constructor({
        healthcheckService: service = healthcheckService
    } = {}) {
        this.healthcheckService = service;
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