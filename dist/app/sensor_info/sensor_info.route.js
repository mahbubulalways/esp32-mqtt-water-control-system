"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const sensor_info_service_1 = require("./sensor_info.service");
const router = express_1.default.Router();
router.get("/", async (req, res) => {
    const data = await sensor_info_service_1.SensorService.getMotorHistoryFromDB();
    res.json(data);
});
exports.default = router;
