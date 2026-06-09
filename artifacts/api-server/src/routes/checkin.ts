import { Router, Request, Response } from "express";
import { db, registrationsTable, usersTable } from "@workspace/db";
import { eq, or } from "drizzle-orm";
import { ManualCheckinBody, ScanCheckinBody } from "@workspace/api-zod";
import { authenticate, requireAdmin } from "../middlewares/auth";
import { formatRegistration } from "./registrations";
import { logger } from "../lib/logger";

const router = Router();

router.use(authenticate, requireAdmin);

async function performCheckin(reg: typeof registrationsTable.$inferSelect): Promise<typeof registrationsTable.$inferSelect> {
  const [updated] = await db.update(registrationsTable)
    .set({ status: "checked_in", checkinAt: new Date() })
    .where(eq(registrationsTable.id, reg.id))
    .returning();
  return updated;
}

router.post("/manual", async (req: Request, res: Response) => {
  const parsed = ManualCheckinBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed" });
    return;
  }

  const { registrationId, email } = parsed.data;

  if (!registrationId && !email) {
    res.status(400).json({ error: "Provide registrationId or email" });
    return;
  }

  let reg: typeof registrationsTable.$inferSelect | undefined;

  if (registrationId) {
    const regs = await db.select().from(registrationsTable).where(eq(registrationsTable.registrationId, registrationId)).limit(1);
    reg = regs[0];
  } else if (email) {
    const users = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email)).limit(1);
    if (users.length) {
      const regs = await db.select().from(registrationsTable).where(eq(registrationsTable.userId, users[0].id)).limit(1);
      reg = regs[0];
    }
  }

  if (!reg) {
    res.status(404).json({ error: "Registration not found" });
    return;
  }

  if (reg.status === "checked_in") {
    const users = await db.select().from(usersTable).where(eq(usersTable.id, reg.userId)).limit(1);
    res.json({ success: false, message: "Already checked in", registration: formatRegistration(reg, users[0]) });
    return;
  }

  const updated = await performCheckin(reg);
  const users = await db.select().from(usersTable).where(eq(usersTable.id, updated.userId)).limit(1);

  logger.info({ registrationId: updated.registrationId }, "Manual check-in");
  res.json({ success: true, message: "Checked in successfully", registration: formatRegistration(updated, users[0]) });
});

router.post("/scan", async (req: Request, res: Response) => {
  const parsed = ScanCheckinBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Invalid QR data" });
    return;
  }

  let registrationId: string;
  try {
    const qrData = JSON.parse(parsed.data.qrData);
    registrationId = qrData.registrationId;
  } catch {
    registrationId = parsed.data.qrData;
  }

  const regs = await db.select().from(registrationsTable).where(eq(registrationsTable.registrationId, registrationId)).limit(1);
  if (!regs.length) {
    res.status(404).json({ error: "Registration not found" });
    return;
  }

  const reg = regs[0];
  if (reg.status === "checked_in") {
    const users = await db.select().from(usersTable).where(eq(usersTable.id, reg.userId)).limit(1);
    res.json({ success: false, message: "Already checked in", registration: formatRegistration(reg, users[0]) });
    return;
  }

  const updated = await performCheckin(reg);
  const users = await db.select().from(usersTable).where(eq(usersTable.id, updated.userId)).limit(1);

  logger.info({ registrationId: updated.registrationId }, "QR scan check-in");
  res.json({ success: true, message: "Checked in successfully", registration: formatRegistration(updated, users[0]) });
});

router.get("/report", async (_req: Request, res: Response) => {
  const allRegs = await db.select({
    status: registrationsTable.status,
    track: registrationsTable.track,
  }).from(registrationsTable);

  const total = allRegs.length;
  const checkedIn = allRegs.filter(r => r.status === "checked_in").length;

  const trackCounts: Record<string, number> = {};
  for (const reg of allRegs.filter(r => r.status === "checked_in")) {
    trackCounts[reg.track] = (trackCounts[reg.track] ?? 0) + 1;
  }

  res.json({
    total,
    checkedIn,
    percentage: total > 0 ? Math.round((checkedIn / total) * 100) : 0,
    byTrack: Object.entries(trackCounts).map(([label, value]) => ({ label, value })),
  });
});

export default router;
