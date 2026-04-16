import mqtt from "mqtt";
import {
  motorLogic,
  updateManualState,
  updateMode,
} from "../app/motor/motor.service";
// t2QkJRMKb_eP77U
// mahbubu_me
const client = mqtt.connect(
  "mqtts://8e1d0eefc02e44a3a0ddf5208780e8d9.s1.eu.hivemq.cloud:8883",
  {
    username: "mahbubu_me",
    password: "t2QkJRMKb_eP77U",
    protocol: "mqtts",
    rejectUnauthorized: false,
  },
);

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
      try {
        const sensor = JSON.parse(data);
        handleSensor(sensor);
      } catch (err) {
        console.error("❌ Invalid sensor JSON:", data);
      }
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
