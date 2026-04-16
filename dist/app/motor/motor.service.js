"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.updateManualState = exports.updateMode = exports.motorLogic = void 0;
const sensor_info_model_1 = require("../sensor_info/sensor_info.model");
const sittings_service_1 = require("../sittings/sittings.service");
let MOTOR_MODE = "MANUAL";
let MANUAL_STATE = null;
let lastAutoState = null;
let session = null;
const DRY = 30;
const WET = 60;
async function initMotorMode() {
    MOTOR_MODE = await sittings_service_1.SittingService.getMotorModeFromDB();
    console.log("Motor mode loaded:", MOTOR_MODE);
}
initMotorMode();
const motorLogic = (mqttClient) => {
    return async (sensor) => {
        // AUTO MODE
        if (MOTOR_MODE === "AUTO") {
            if (sensor.soilMoisture < DRY && lastAutoState !== true) {
                mqttClient.publish("motor/command", "ON");
                session = {
                    start: sensor,
                    motorStart: new Date(),
                };
                lastAutoState = true;
            }
            if (sensor.soilMoisture > WET && lastAutoState !== false && session) {
                mqttClient.publish("motor/command", "OFF");
                await sensor_info_model_1.SensorInfoModel.create({
                    ...session,
                    soilMoistureEnd: sensor.soilMoisture,
                    temperatureEnd: sensor.temperature,
                    humidityEnd: sensor.humidity,
                    waterLevelEnd: sensor.waterLevel,
                    motorOff: new Date(),
                });
                session = null;
                lastAutoState = false;
            }
        }
        // MANUAL MODE
        if (MOTOR_MODE === "MANUAL") {
            if (MANUAL_STATE === "ON") {
                mqttClient.publish("motor/command", "ON");
                if (!session) {
                    session = {
                        start: sensor,
                        motorStart: new Date(),
                    };
                }
            }
            if (MANUAL_STATE === "OFF" && session) {
                mqttClient.publish("motor/command", "OFF");
                await sensor_info_model_1.SensorInfoModel.create({
                    ...session,
                    soilMoistureEnd: sensor.soilMoisture,
                    temperatureEnd: sensor.temperature,
                    humidityEnd: sensor.humidity,
                    waterLevelEnd: sensor.waterLevel,
                    motorOff: new Date(),
                });
                session = null;
            }
        }
    };
};
exports.motorLogic = motorLogic;
// EXPORT UPDATERS (IMPORTANT)
const updateMode = async (mode) => {
    const motor_mode = await sittings_service_1.SittingService.updateMotorMode(mode);
    MOTOR_MODE = motor_mode ?? "MANUAL";
};
exports.updateMode = updateMode;
const updateManualState = async (state) => {
    MANUAL_STATE = state;
};
exports.updateManualState = updateManualState;
