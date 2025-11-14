"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.Borrow = void 0;
const mongoose_1 = require("mongoose");
const borrowSchema = new mongoose_1.Schema({
    bookId: {
        type: mongoose_1.Schema.Types.ObjectId,
        required: true,
        ref: "Book",
    },
    quantity: {
        type: Number,
        required: true,
        min: [1, "Quantity Will not be less than 1"],
    },
    name: {
        type: String,
        required: true,
        min: [3, "Name must be 2 character."],
    },
    phone: { type: String, required: true },
    borrowDate: { type: Date, default: Date.now },
    dueDate: {
        type: Date,
        required: true,
    },
}, {
    timestamps: true,
    versionKey: false,
});
exports.Borrow = (0, mongoose_1.model)("Borrow", borrowSchema);
