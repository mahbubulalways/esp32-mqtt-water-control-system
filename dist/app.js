"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const sensor_info_route_1 = __importDefault(require("./app/sensor_info/sensor_info.route"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use("/api/history", sensor_info_route_1.default);
app.get("/", (req, res) => {
    res.json({ status: 201, success: true, message: "Server is running" });
});
exports.default = app;
