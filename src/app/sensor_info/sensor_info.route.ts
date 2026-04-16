import express from "express";
import { SensorService } from "./sensor_info.service";

const router = express.Router();

router.get("/", async (req, res) => {
  const data = await SensorService.getMotorHistoryFromDB();
  res.json(data);
});

export default router;
