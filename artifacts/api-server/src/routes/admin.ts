import { Router, Request, Response } from "express";
import { db, registrationsTable, usersTable } from "@workspace/db";
import { eq, ilike, or, desc, sql } from "drizzle-orm";
import { ApproveRegistrationParams, RejectRegistrationParams, BulkApproveRegistrationsBody } from "@workspace/api-zod";
import { authenticate, requireAdmin } from "../middlewares/auth";
import { formatRegistration } from "./registrations";
import { logger } from "../lib/logger";

const router = Router();

router.use(authenticate, requireAdmin);

router.get("/registrations", async (req: Request, res: Response) => {
  const rawStatus = Array.isArray(req.query.status) ? req.query.status[0] : req.query.status;
  const rawTrack = Array.isArray(req.query.track) ? req.query.track[0] : req.query.track;
  const rawSearch = Array.isArray(req.query.search) ? req.query.search[0] : req.query.search;
  const rawPage = Array.isArray(req.query.page) ? req.query.page[0] : req.query.page;
  const rawLimit = Array.isArray(req.query.limit) ? req.query.limit[0] : req.query.limit;
  const status = rawStatus as string | undefined;
  const track = rawTrack as string | undefined;
  const search = rawSearch as string | undefined;
  const page = rawPage ? parseInt(String(rawPage)) : 1;
  const limit = rawLimit ? parseInt(String(rawLimit)) : 20;

  const offset = (page - 1) * limit;

  let baseQuery = db.select({
    reg: registrationsTable,
    user: usersTable,
  }).from(registrationsTable).leftJoin(usersTable, eq(registrationsTable.userId, usersTable.id));

  if (status) {
    const s = status as "pending" | "confirmed" | "rejected" | "checked_in";
    baseQuery = baseQuery.where(eq(registrationsTable.status, s)) as typeof baseQuery;
  }
  if (track) {
    const t = track as "Web Dev" | "Mobile App" | "AI/ML" | "IoT" | "Blockchain" | "Open Innovation";
    baseQuery = baseQuery.where(eq(registrationsTable.track, t)) as typeof baseQuery;
  }
  if (search) {
    const s = `%${search}%`;
    baseQuery = baseQuery.where(
      or(
        ilike(registrationsTable.teamName, s),
        ilike(registrationsTable.registrationId, s),
        sql`${usersTable.email} ILIKE ${s}`,
        sql`${usersTable.fullName} ILIKE ${s}`,
      )
    ) as typeof baseQuery;
  }

  const allRows = await baseQuery.orderBy(desc(registrationsTable.createdAt));
  const total = allRows.length;
  const pageRows = allRows.slice(offset, offset + limit);

  const data = pageRows.map(row => formatRegistration(row.reg, row.user ?? undefined));

  res.json({ data, total, page, limit });
});

router.put("/registrations/:id/approve", async (req: Request, res: Response) => {
  const parsed = ApproveRegistrationParams.safeParse({ id: parseInt(String(req.params.id)) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [updated] = await db.update(registrationsTable)
    .set({ status: "confirmed" })
    .where(eq(registrationsTable.id, parsed.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Registration not found" });
    return;
  }

  const users = await db.select().from(usersTable).where(eq(usersTable.id, updated.userId)).limit(1);
  logger.info({ registrationId: updated.registrationId }, "Registration approved");
  res.json(formatRegistration(updated, users[0]));
});

router.put("/registrations/:id/reject", async (req: Request, res: Response) => {
  const parsed = RejectRegistrationParams.safeParse({ id: parseInt(String(req.params.id)) });
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const [updated] = await db.update(registrationsTable)
    .set({ status: "rejected" })
    .where(eq(registrationsTable.id, parsed.data.id))
    .returning();

  if (!updated) {
    res.status(404).json({ error: "Registration not found" });
    return;
  }

  const users = await db.select().from(usersTable).where(eq(usersTable.id, updated.userId)).limit(1);
  logger.info({ registrationId: updated.registrationId }, "Registration rejected");
  res.json(formatRegistration(updated, users[0]));
});

router.get("/stats", async (_req: Request, res: Response) => {
  const all = await db.select({
    status: registrationsTable.status,
    userId: registrationsTable.userId,
  }).from(registrationsTable);

  const userIds = all.map(r => r.userId);
  const users = userIds.length > 0
    ? await db.select({ id: usersTable.id, registrationNumber: usersTable.registrationNumber }).from(usersTable)
    : [];

  const userMap = new Map(users.map(u => [u.id, u]));

  const totalRegistrations = all.length;
  const confirmed = all.filter(r => r.status === "confirmed").length;
  const pending = all.filter(r => r.status === "pending").length;
  const rejected = all.filter(r => r.status === "rejected").length;
  const checkedIn = all.filter(r => r.status === "checked_in").length;
  const srmStudents = all.filter(r => {
    const u = userMap.get(r.userId);
    return u?.registrationNumber != null;
  }).length;

  res.json({
    totalRegistrations,
    confirmed,
    pending,
    rejected,
    checkedIn,
    srmStudents,
    externalParticipants: totalRegistrations - srmStudents,
    totalRevenue: (totalRegistrations - srmStudents) * 500,
  });
});

router.get("/charts", async (_req: Request, res: Response) => {
  const allRegs = await db.select({
    track: registrationsTable.track,
    createdAt: registrationsTable.createdAt,
    userId: registrationsTable.userId,
  }).from(registrationsTable);

  const allUsers = await db.select({
    id: usersTable.id,
    department: usersTable.department,
    yearOfStudy: usersTable.yearOfStudy,
  }).from(usersTable);
  const userMap = new Map(allUsers.map(u => [u.id, u]));

  const trackCounts: Record<string, number> = {};
  const deptCounts: Record<string, number> = {};
  const yearCounts: Record<string, number> = {};
  const trendCounts: Record<string, number> = {};

  for (const reg of allRegs) {
    trackCounts[reg.track] = (trackCounts[reg.track] ?? 0) + 1;

    const user = userMap.get(reg.userId);
    if (user?.department) {
      deptCounts[user.department] = (deptCounts[user.department] ?? 0) + 1;
    }
    if (user?.yearOfStudy) {
      yearCounts[user.yearOfStudy] = (yearCounts[user.yearOfStudy] ?? 0) + 1;
    }

    const dateKey = reg.createdAt.toISOString().split("T")[0];
    trendCounts[dateKey] = (trendCounts[dateKey] ?? 0) + 1;
  }

  res.json({
    byTrack: Object.entries(trackCounts).map(([label, value]) => ({ label, value })),
    byDepartment: Object.entries(deptCounts).map(([label, value]) => ({ label, value })),
    byYear: Object.entries(yearCounts).map(([label, value]) => ({ label, value })),
    registrationTrend: Object.entries(trendCounts).sort().map(([date, count]) => ({ date, count })),
  });
});

router.post("/registrations/bulk-approve", async (req: Request, res: Response) => {
  const parsed = BulkApproveRegistrationsBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid request" });
    return;
  }

  const { ids } = parsed.data;
  for (const id of ids) {
    await db.update(registrationsTable)
      .set({ status: "confirmed" })
      .where(eq(registrationsTable.id, id));
  }

  logger.info({ count: ids.length }, "Bulk approved registrations");
  res.json({ message: `${ids.length} registrations approved` });
});

export default router;
