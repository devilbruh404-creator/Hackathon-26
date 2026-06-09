import { Router, Request, Response } from "express";
import { db, announcementsTable } from "@workspace/db";
import { desc } from "drizzle-orm";
import { CreateAnnouncementBody } from "@workspace/api-zod";
import { authenticate, requireAdmin } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

router.get("/", async (_req: Request, res: Response) => {
  const announcements = await db.select().from(announcementsTable).orderBy(desc(announcementsTable.createdAt));
  res.json(announcements.map(a => ({
    id: a.id,
    title: a.title,
    content: a.content,
    createdAt: a.createdAt,
  })));
});

router.post("/", authenticate, requireAdmin, async (req: Request, res: Response) => {
  const parsed = CreateAnnouncementBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed" });
    return;
  }

  const [announcement] = await db.insert(announcementsTable).values({
    title: parsed.data.title,
    content: parsed.data.content,
    createdBy: req.user!.id,
  }).returning();

  logger.info({ announcementId: announcement.id }, "Announcement created");
  res.status(201).json({
    id: announcement.id,
    title: announcement.title,
    content: announcement.content,
    createdAt: announcement.createdAt,
  });
});

export default router;
