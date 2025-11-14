import express, { NextFunction, Request, Response } from "express";
import { Book } from "../model/books.model";
import { Borrow } from "../model/borrow.model";

export const borrowRoutes = express.Router();

borrowRoutes.post(
  "/",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      const { bookId, quantity, name, phone, dueDate } = req.body;

      // Validate input
      if (!bookId || !quantity || !name || !phone || !dueDate) {
        return res.status(400).json({
          success: false,
          message: "All fields are required",
        });
      }

      const book = await Book.findById(bookId);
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
      await book.save();

      // Create borrow record
      const borrow = await Borrow.create({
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
    } catch (error) {
      console.error("Borrow Route Error:", error); // ✅ log full error
      res.status(500).json({
        success: false,
        message: "Something went wrong!",
        error: error instanceof Error ? error.message : error,
      });
    }
  }
);

borrowRoutes.get(
  "/all",
  async (req: Request, res: Response, next: NextFunction) => {
    try {
      // Fetch all borrows and populate book info
      const borrows = await Borrow.find()
        .populate("bookId", "title author isbn photo genre copies") // populate the referenced Book document
        .sort({ borrowDate: -1 }); // optional: latest borrow first

      res.status(200).json({
        success: true,
        message: "All borrowed books retrieved successfully",
        data: borrows,
      });
    } catch (error) {
      next(error);
    }
  }
);

borrowRoutes.get("/summary", async (req: Request, res: Response, next) => {
  try {
    const page = parseInt(req.query.page as string) || 1;
    const limit = parseInt(req.query.limit as string) || 10;
    const skip = (page - 1) * limit;

    const summary = await Borrow.aggregate([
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
    const totalCount = summary[0].totalCount[0]?.count || 0;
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
  } catch (error) {
    next(error);
  }
});
