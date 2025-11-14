"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const cors_1 = __importDefault(require("cors"));
const express_1 = __importDefault(require("express"));
const books_controllers_1 = require("./app/controllers/books.controllers");
const borrows_controllers_1 = require("./app/controllers/borrows.controllers");
const globalErrorHandler_1 = __importDefault(require("./app/middlewares/globalErrorHandler"));
const app = (0, express_1.default)();
app.use((0, cors_1.default)({
    origin: ["https://b5a4-vidyamondir.web.app", "http://localhost:5173"],
    // credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
}));
app.use(express_1.default.json());
app.use("/books", books_controllers_1.booksRoutes);
app.use("/borrow", borrows_controllers_1.borrowRoutes);
app.get("/", (req, res) => {
    res.send({ message: "Server is Running" });
});
app.use((req, res, next) => {
    res.status(404).json({
        success: false,
        message: "404! Route Not Found",
    });
});
app.use(globalErrorHandler_1.default);
exports.default = app;
