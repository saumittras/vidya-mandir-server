import { model, Schema } from "mongoose";
import { IBorrow } from "../interface/borrow.interface";

const borrowSchema = new Schema<IBorrow>(
  {
    bookId: {
      type: Schema.Types.ObjectId,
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
  },
  {
    timestamps: true,
    versionKey: false,
  }
);

export const Borrow = model<IBorrow>("Borrow", borrowSchema);
