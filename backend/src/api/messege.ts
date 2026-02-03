// ./api/message.ts
import { Router, Request, Response } from "express";
import { pool } from "../db"; // убедитесь, что путь к db.ts правильный

const messageRouter = Router();

// GET /api/message — получить все сообщения
messageRouter.get("/", async (req: Request, res: Response) => {
  try {
    const result = await pool.query("SELECT * FROM messages ORDER BY created_at DESC");
    res.json(result.rows);
  } catch (err) {
    console.error("Ошибка при получении сообщений:", err);
    res.status(500).json({ error: "Не удалось загрузить сообщения" });
  }
});

// POST /api/message — отправить новое сообщение
messageRouter.post("/", async (req: Request, res: Response) => {
  const { user_id, text } = req.body;

  // Простая валидация
  if (!user_id || !text) {
    return res.status(400).json({ error: "Требуются поля: user_id и text" });
  }

  try {
    const result = await pool.query(
      "INSERT INTO messages (user_id, text) VALUES ($1, $2) RETURNING *",
      [user_id, text]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    console.error("Ошибка при сохранении сообщения:", err);
    res.status(500).json({ error: "Не удалось отправить сообщение" });
  }
});

export default messageRouter;