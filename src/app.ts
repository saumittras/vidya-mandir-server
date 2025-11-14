import cors from "cors";
import express, { Application, Request, Response } from "express";
import { booksRoutes } from "./app/controllers/books.controllers";
import { borrowRoutes } from "./app/controllers/borrows.controllers";
import globalErrorHandler from "./app/middlewares/globalErrorHandler";

const app: Application = express();

app.use(
  cors({
    origin: ["https://b5a4-vidyamondir.web.app", "http://localhost:5173"],
    // credentials: true,
    methods: ["GET", "POST", "PUT", "PATCH", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type", "Authorization"],
  })
);

app.use(express.json());

app.use("/books", booksRoutes);
app.use("/borrow", borrowRoutes);

app.get("/", (req: Request, res: Response) => {
  res.send({ message: "Server is Running" });
});

app.use((req: Request, res: Response, next) => {
  res.status(404).json({
    success: false,
    message: "404! Route Not Found",
  });
});

app.use(globalErrorHandler);
export default app;
