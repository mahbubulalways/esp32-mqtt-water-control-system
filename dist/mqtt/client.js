"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.initMQTT = void 0;
const mqtt_1 = __importDefault(require("mqtt"));
const motor_service_1 = require("../app/motor/motor.service");
// t2QkJRMKb_eP77U
// mahbubu_me
const client = mqtt_1.default.connect("mqtts://8e1d0eefc02e44a3a0ddf5208780e8d9.s1.eu.hivemq.cloud:8883", {
    username: "mahbubu_me",
    password: "t2QkJRMKb_eP77U",
    protocol: "mqtts",
    rejectUnauthorized: false,
});
const initMQTT = async () => {
    const handleSensor = (0, motor_service_1.motorLogic)(client);
    client.on("connect", () => {
        console.log("✅ MQTT Connected");
        client.subscribe("sensor/info");
        client.subscribe("motor/mode");
        client.subscribe("motor/state");
    });
    client.on("message", async (topic, message) => {
        const data = message.toString();
        if (topic === "sensor/info") {
            try {
                const sensor = JSON.parse(data);
                handleSensor(sensor);
            }
            catch (err) {
                console.error("❌ Invalid sensor JSON:", data);
            }
        }
        if (topic === "motor/mode") {
            console.log("⚙ Mode:", data);
            // update in DB
            await (0, motor_service_1.updateMode)(data);
        }
        if (topic === "motor/state") {
            console.log("🔘 Manual Motor:", data);
            // only update runtime memory (NO DB SAVE)
            await (0, motor_service_1.updateManualState)(data);
        }
    });
};
exports.initMQTT = initMQTT;
