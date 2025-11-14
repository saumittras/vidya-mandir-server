import express, { Request, Response } from "express";
import { Book } from "../model/books.model";

export const booksRoutes = express.Router();

booksRoutes.post("/", async (req: Request, res: Response, next) => {
  try {
    const body = req.body;
    const data = await Book.create(body);

    res.status(201).json({
      success: true,
      message: "Book created successfully",
      data: data,
    });
  } catch (error) {
    next(error);
  }
});

booksRoutes.get("/", async (req: Request, res: Response, next) => {
  try {
    const { filter, search, sortBy, sort, limit, page } = req.query;

    const query: Record<string, unknown> = {};

    // Filter by genre
    if (filter) {
      query.genre = (filter as string).toUpperCase();
    }

    // Search by title or author
    if (search) {
      query.$or = [
        { title: { $regex: search as string, $options: "i" } },
        { author: { $regex: search as string, $options: "i" } },
      ];
    }

    const pageNumber = parseInt(page as string) || 1;
    const pageSize = parseInt(limit as string) || 10;
    const skip = (pageNumber - 1) * pageSize;

    // Sort
    let sortOption: Record<string, 1 | -1> = {};
    if (sortBy) {
      sortOption[sortBy as string] = sort === "asc" ? 1 : -1;
    }

    const totalBooks = await Book.countDocuments(query);
    const books = await Book.find(query)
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
  } catch (error) {
    next(error);
  }
});

booksRoutes.get("/:bookId", async (req: Request, res: Response, next) => {
  try {
    const bookId = req.params.bookId;
    const book = await Book.findById(bookId);

    let message;
    if (book === null) {
      message = "Book Not Found";
    } else {
      message = "Book retrieved successfully";
    }
    res.status(201).json({
      success: true,
      message: message,
      data: book,
    });
  } catch (error) {
    next(error);
  }
});

booksRoutes.patch("/:id", async (req: Request, res: Response, next) => {
  try {
    console.log(req.body);
    const bookId = req.params.id;
    const updateData = req.body;
    const book = await Book.findByIdAndUpdate(bookId, updateData, {
      new: true,
    });

    res.status(201).json({
      success: true,
      message: "Book updated successfully",
      data: book,
    });
  } catch (error) {
    next(error);
  }
});

booksRoutes.delete("/:bookId", async (req: Request, res: Response, next) => {
  try {
    const bookId = req.params.bookId;
    const book = await Book.deleteOne({ _id: bookId }, { new: true });
    const book1 = await Book.findById(bookId);

    res.status(201).json({
      success: true,
      message: "Book deleted successfully",
      data: book1,
    });
  } catch (error) {
    next(error);
  }
});
