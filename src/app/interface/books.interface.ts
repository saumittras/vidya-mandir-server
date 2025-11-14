import { Model } from "mongoose";

export interface IBooks {
  title: string;
  author: string;
  genre: string;
  isbn: string;
  description: string;
  copies: number;
  available: boolean;
  photo: string;
  borrowCount: number;
  view: number;
}

export interface BookStaticsMethods extends Model<IBooks> {
  reduceCopies(bookId: string, quantity: number): Promise<IBooks>;
}
