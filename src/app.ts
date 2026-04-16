import express from "express";
import cors from "cors";
import historyRoutes from "./app/sensor_info/sensor_info.route";

const app = express();

app.use(cors());
app.use(express.json());

app.use("/api/history", historyRoutes);
app.get("/", (req, res) => {
  res.json({ status: 201, success: true, message: "Server is running" });
});
export default app;
