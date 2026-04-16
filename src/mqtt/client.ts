import mqtt from "mqtt";
import {
  motorLogic,
  updateManualState,
  updateMode,
} from "../app/motor/motor.service";

const client = mqtt.connect("mqtt://broker.hivemq.com");

export const initMQTT = async () => {
  const handleSensor = motorLogic(client);

  client.on("connect", () => {
    console.log("✅ MQTT Connected");

    client.subscribe("sensor/info");
    client.subscribe("motor/mode");
    client.subscribe("motor/state");
  });

  client.on("message", async (topic, message) => {
    const data = message.toString();

    if (topic === "sensor/info") {
      const sensor = JSON.parse(data);
      console.log("📡 Sensor:", sensor);

      handleSensor(sensor);
    }

    if (topic === "motor/mode") {
      console.log("⚙ Mode:", data);

      // update in DB
      await updateMode(data as "AUTO" | "MANUAL");
    }

    if (topic === "motor/state") {
      console.log("🔘 Manual Motor:", data);

      // only update runtime memory (NO DB SAVE)
      await updateManualState(data as "ON" | "OFF");
    }
  });
};
