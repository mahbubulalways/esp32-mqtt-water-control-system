import { SensorInfoModel } from "../sensor_info/sensor_info.model";
import { SittingService } from "../sittings/sittings.service";

let MOTOR_MODE: "AUTO" | "MANUAL" = "MANUAL";
let MANUAL_STATE: "ON" | "OFF" | null = null;

let lastAutoState: boolean | null = null;

let session: any = null;

const DRY = 30;
const WET = 60;

async function initMotorMode() {
  MOTOR_MODE = await SittingService.getMotorModeFromDB();
  console.log("Motor mode loaded:", MOTOR_MODE);
}

initMotorMode();

export const motorLogic = (mqttClient: any) => {
  return async (sensor: any) => {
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

        await SensorInfoModel.create({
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

        await SensorInfoModel.create({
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

// EXPORT UPDATERS (IMPORTANT)
export const updateMode = async (mode: "AUTO" | "MANUAL") => {
  const motor_mode = await SittingService.updateMotorMode(mode);
  MOTOR_MODE = motor_mode ?? "MANUAL";
};

export const updateManualState = async (state: "ON" | "OFF" | null) => {
  MANUAL_STATE = state;
};
