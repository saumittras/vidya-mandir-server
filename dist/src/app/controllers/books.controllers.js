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
exports.booksRoutes = void 0;
const express_1 = __importDefault(require("express"));
const books_model_1 = require("../model/books.model");
exports.booksRoutes = express_1.default.Router();
exports.booksRoutes.post("/", (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const body = req.body;
        const data = yield books_model_1.Book.create(body);
        res.status(201).json({
            success: true,
            message: "Book created successfully",
            data: data,
        });
    }
    catch (error) {
        next(error);
    }
}));
exports.booksRoutes.get("/", (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const { filter, search, sortBy, sort, limit, page } = req.query;
        const query = {};
        // Filter by genre
        if (filter) {
            query.genre = filter.toUpperCase();
        }
        // Search by title or author
        if (search) {
            query.$or = [
                { title: { $regex: search, $options: "i" } },
                { author: { $regex: search, $options: "i" } },
            ];
        }
        const pageNumber = parseInt(page) || 1;
        const pageSize = parseInt(limit) || 10;
        const skip = (pageNumber - 1) * pageSize;
        // Sort
        let sortOption = {};
        if (sortBy) {
            sortOption[sortBy] = sort === "asc" ? 1 : -1;
        }
        const totalBooks = yield books_model_1.Book.countDocuments(query);
        const books = yield books_model_1.Book.find(query)
            .sort(sortOption)
            .skip(skip)
            .limit(pageSize);
        res.status(200).json({
            success: true,
            message: "Books retrieved successfully",
            data: books,
            total: totalBooks,
            page: pageNumber,
            pages: Math.ceil(totalBooks / pageSize),
        });
    }
    catch (error) {
        next(error);
    }
}));
exports.booksRoutes.get("/:bookId", (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const bookId = req.params.bookId;
        const book = yield books_model_1.Book.findById(bookId);
        let message;
        if (book === null) {
            message = "Book Not Found";
        }
        else {
            message = "Book retrieved successfully";
        }
        res.status(201).json({
            success: true,
            message: message,
            data: book,
        });
    }
    catch (error) {
        next(error);
    }
}));
exports.booksRoutes.patch("/:id", (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        console.log(req.body);
        const bookId = req.params.id;
        const updateData = req.body;
        const book = yield books_model_1.Book.findByIdAndUpdate(bookId, updateData, {
            new: true,
        });
        res.status(201).json({
            success: true,
            message: "Book updated successfully",
            data: book,
        });
    }
    catch (error) {
        next(error);
    }
}));
exports.booksRoutes.delete("/:bookId", (req, res, next) => __awaiter(void 0, void 0, void 0, function* () {
    try {
        const bookId = req.params.bookId;
        const book = yield books_model_1.Book.deleteOne({ _id: bookId }, { new: true });
        const book1 = yield books_model_1.Book.findById(bookId);
        res.status(201).json({
            success: true,
            message: "Book deleted successfully",
            data: book1,
        });
    }
    catch (error) {
        next(error);
    }
}));
