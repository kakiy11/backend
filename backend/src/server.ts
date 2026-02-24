import express, { Request, Response } from "express";
import cors from 'cors'
import authRouter from "./api/auth";
import messageRouter from "./api/messege";
// import { pool, createTable } from "./db";
const app = express();

app.use(express.json());
app.use(cors({ origin: "http://localhost:5173", credentials: true }));
app.use("/api/auth", authRouter);
app.use("/api/message", messageRouter);
app.get("/", (req: Request, res: Response) => {
  res.json({ status: "ok" });
});

const PORT = 3001;

app.listen(PORT, () => {
  console.log(`Server running on http://localhost:${PORT}`);
});
