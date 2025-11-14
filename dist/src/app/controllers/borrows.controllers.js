"use strict";
var __awaiter = (this && this.__awaiter) || function (thisArg, _arguments, P, generator) {
    function adopt(value) { return value instanceof P ? value : new P(function (resolve) { resolve(value); }); }
    return new (P || (P = Promise))(function (resolve, reject) {
        function fulfilled(value) { try { step(generator.next(value)); } catch (e) { reject(e); } }
        function rejected(value) { try { step(generator["throw"](value)); } catch (e) { reject(e); } }
        function step(result) { result.done ? resolve(result.value) : adopt(result.value).then(fulfilled, rejected); }
        step((generator = generator.apply(thisArg, _arguments || [])).next());
    });
};
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
exports.borrowRoutes = void 0;
const express_1 = __importDefault(require("express"));
const books_model_1 = require("../model/books.model");
const borrow_model_1 = require("../model/borrow.model");
exports.borrowRoutes = express_1.default.Router();
exports.borrowRoutes.post("/", (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { bookId, quantity, name, phone, dueDate } = req.body;
        // Validate input
        if (!bookId || !quantity || !name || !phone || !dueDate) {
            return res.status(400).json({
                success: false,
                message: "All fields are required",
            });
        }
        const book = yield books_model_1.Book.findById(bookId);
        if (!book) {
            return res.status(404).json({
                success: false,
                message: "Book does not exist",
            });
        }
        if (book.copies < quantity) {
            return res.status(400).json({
                success: false,
                message: "Not enough copies available",
            });
        }
        // Reduce available copies
        book.copies -= quantity;
        yield book.save();
        // Create borrow record
        const borrow = yield borrow_model_1.Borrow.create({
            bookId,
            quantity,
            name,
            phone,
            dueDate,
        });
        res.status(201).json({
            success: true,
            message: "Book borrowed successfully",
            data: borrow,
        });
    }
    catch (error) {
        console.error("Borrow Route Error:", error); // ✅ log full error
        res.status(500).json({
            success: false,
            message: "Something went wrong!",
            error: error instanceof Error ? error.message : error,
        });
    }
}));
exports.borrowRoutes.get("/all", (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        // Fetch all borrows and populate book info
        const borrows = yield borrow_model_1.Borrow.find()
            .populate("bookId", "title author isbn photo genre copies") // populate the referenced Book document
            .sort({ borrowDate: -1 }); // optional: latest borrow first
        res.status(200).json({
            success: true,
            message: "All borrowed books retrieved successfully",
            data: borrows,
        });
    }
    catch (error) {
        next(error);
    }
}));
exports.borrowRoutes.get("/summary", (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    var _a;
    try {
        const page = parseInt(req.query.page) || 1;
        const limit = parseInt(req.query.limit) || 10;
        const skip = (page - 1) * limit;
        const summary = yield borrow_model_1.Borrow.aggregate([
            {
                $group: {
                    _id: "$bookId",
                    totalQuantity: { $sum: "$quantity" },
                },
            },
            {
                $lookup: {
                    from: "books",
                    localField: "_id",
                    foreignField: "_id",
                    as: "bookInfo",
                },
            },
            { $unwind: "$bookInfo" },
            {
                $project: {
                    _id: 0,
                    book: {
                        id: "$bookInfo._id",
                        title: "$bookInfo.title",
                        isbn: "$bookInfo.isbn",
                        photo: "$bookInfo.photo",
                    },
                    totalQuantity: 1,
                },
            },
            {
                $facet: {
                    data: [{ $skip: skip }, { $limit: limit }],
                    totalCount: [{ $count: "count" }],
                },
            },
        ]);
        const data = summary[0].data;
        const totalCount = ((_a = summary[0].totalCount[0]) === null || _a === void 0 ? void 0 : _a.count) || 0;
        res.status(200).json({
            success: true,
            message: "Borrowed books summary retrieved successfully",
            data: data,
            meta: {
                page,
                limit,
                totalCount,
                totalPages: Math.ceil(totalCount / limit),
            },
        });
    }
    catch (error) {
        next(error);
    }
}));
