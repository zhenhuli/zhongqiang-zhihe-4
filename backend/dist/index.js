"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const express_1 = __importDefault(require("express"));
const cors_1 = __importDefault(require("cors"));
const directories_1 = __importDefault(require("./routes/directories"));
const files_1 = __importDefault(require("./routes/files"));
const operations_1 = __importDefault(require("./routes/operations"));
const app = (0, express_1.default)();
const PORT = process.env.PORT || 3004;
app.use((0, cors_1.default)());
app.use(express_1.default.json());
app.use(express_1.default.urlencoded({ extended: true }));
app.use('/api/directories', directories_1.default);
app.use('/api/files', files_1.default);
app.use('/api', operations_1.default);
app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', message: 'Cloud Disk API is running' });
});
app.listen(PORT, () => {
    console.log(`Cloud Disk Backend is running on port ${PORT}`);
});
