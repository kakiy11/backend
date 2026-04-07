import { Router, Request, Response } from "express";
import prisma from "../db";

const messageRouter = Router();

// Интерфейсы для типизации
interface MessageQuery {
  chatId?: string;
}

interface MessageCreateBody {
  chatId?: string | number;
  authorId?: string | number;
  content?: string;
}

interface DeleteBody {
  userId?: string | number;
}

// GET /api/message?chatId=123
messageRouter.get("/", async (req: Request<{}, {}, {}, MessageQuery>, res: Response) => {
  try {
    const { chatId } = req.query;

    if (!chatId) {
      return res.status(400).json({ error: "Требуется параметр: chatId" });
    }

    const messages = await prisma.message.findMany({
      where: {
        chatId: Number(chatId)
      },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true
          }
        }
      },
      orderBy: {
        createdAt: "asc"
      }
    });

    res.json(messages);
  } catch (err) {
    console.error("Ошибка при получении сообщений:", err);
    res.status(500).json({ error: "Не удалось загрузить сообщения" });
  }
});

// POST /api/message
messageRouter.post("/", async (req: Request<{}, {}, MessageCreateBody>, res: Response) => {
  const { chatId, authorId, content } = req.body;

  if (!chatId || !authorId || !content) {
    return res.status(400).json({ 
      error: "Требуются поля: chatId, authorId, content" 
    });
  }

  if (typeof content !== "string" || content.trim().length === 0) {
    return res.status(400).json({ error: "Сообщение не может быть пустым" });
  }

  try {
    const chatUser = await prisma.chatUser.findUnique({
      where: {
        chatId_userId: {
          chatId: Number(chatId),
          userId: Number(authorId)
        }
      }
    });

    if (!chatUser) {
      return res.status(403).json({ 
        error: "Пользователь не является участником этого чата" 
      });
    }

    const newMessage = await prisma.message.create({
      data: {
        content: content.trim(),
        authorId: Number(authorId),
        chatId: Number(chatId)
      },
      include: {
        author: {
          select: {
            id: true,
            username: true
          }
        }
      }
    });

    res.status(201).json(newMessage);
  } catch (err: any) {
    console.error("Ошибка при сохранении сообщения:", err);
    
    if (err.code === "P2002") {
      return res.status(409).json({ error: "Конфликт данных" });
    }
    
    res.status(500).json({ error: "Не удалось отправить сообщение" });
  }
});

// DELETE /api/message/:id
messageRouter.delete("/:id", async (req: Request<{ id: string }, {}, DeleteBody>, res: Response) => {
  const { id } = req.params;
  const { userId } = req.body;

  if (!userId) {
    return res.status(401).json({ error: "Требуется авторизация" });
  }

  try {
    const message = await prisma.message.findUnique({
      where: { id: Number(id) }
    });

    if (!message) {
      return res.status(404).json({ error: "Сообщение не найдено" });
    }

    if (message.authorId === Number(userId)) {
      await prisma.message.delete({ where: { id: Number(id) } });
      return res.json({ success: true, message: "Сообщение удалено" });
    }

    const chatUser = await prisma.chatUser.findUnique({
      where: {
        chatId_userId: {
          chatId: message.chatId,
          userId: Number(userId)
        }
      }
    });

    if (!chatUser || chatUser.role !== "admin") {
      return res.status(403).json({ error: "Нет прав на удаление" });
    }

    await prisma.message.delete({ where: { id: Number(id) } });
    res.json({ success: true, message: "Сообщение удалено" });

  } catch (err) {
    console.error("Ошибка при удалении сообщения:", err);
    res.status(500).json({ error: "Не удалось удалить сообщение" });
  }
});

// GET /api/message/:id
messageRouter.get("/:id", async (req: Request<{ id: string }>, res: Response) => {
  try {
    const { id } = req.params;

    const message = await prisma.message.findUnique({
      where: { id: Number(id) },
      include: {
        author: {
          select: {
            id: true,
            username: true,
            email: true
          }
        },
        chat: {
          select: {
            id: true,
            name: true,
            isGroup: true
          }
        }
      }
    });

    if (!message) {
      return res.status(404).json({ error: "Сообщение не найдено" });
    }

    res.json(message);
  } catch (err) {
    console.error("Ошибка при получении сообщения:", err);
    res.status(500).json({ error: "Не удалось загрузить сообщение" });
  }
});

export default messageRouter;