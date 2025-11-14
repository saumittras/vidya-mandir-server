import { Types } from "mongoose";

export interface IBorrow {
  bookId: Types.ObjectId;
  quantity: number;
  name: string;
  phone: string;
  borrowDate: Date;
  dueDate: Date;
}
