import { Router, Request, Response } from "express";
import QRCode from "qrcode";
import { db, registrationsTable, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { CreateRegistrationBody } from "@workspace/api-zod";
import { authenticate } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

function generateRegistrationId(): string {
  const year = new Date().getFullYear();
  const random = Math.floor(10000 + Math.random() * 90000);
  return `SRM-${year}-${random}`;
}

function formatRegistration(reg: typeof registrationsTable.$inferSelect, user?: typeof usersTable.$inferSelect) {
  return {
    id: reg.id,
    registrationId: reg.registrationId,
    userId: reg.userId,
    teamName: reg.teamName,
    teamSize: reg.teamSize,
    track: reg.track,
    memberEmails: reg.memberEmails ?? [],
    experienceLevel: reg.experienceLevel,
    previousHackathon: reg.previousHackathon,
    dietaryRestrictions: reg.dietaryRestrictions ?? [],
    tshirtSize: reg.tshirtSize,
    status: reg.status,
    qrCode: reg.qrCode,
    checkinAt: reg.checkinAt ? reg.checkinAt.toISOString() : null,
    createdAt: reg.createdAt,
    user: user ? {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      registrationNumber: user.registrationNumber,
      department: user.department,
      yearOfStudy: user.yearOfStudy,
      role: user.role,
      createdAt: user.createdAt,
    } : undefined,
  };
}

router.post("/", authenticate, async (req: Request, res: Response) => {
  const parsed = CreateRegistrationBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed: " + parsed.error.message });
    return;
  }

  const { teamName, teamSize, track, memberEmails, experienceLevel, previousHackathon, dietaryRestrictions, tshirtSize, codeOfConductAccepted } = parsed.data;

  if (!codeOfConductAccepted) {
    res.status(400).json({ error: "Code of conduct must be accepted" });
    return;
  }

  const existingUser = await db.select({ id: registrationsTable.id }).from(registrationsTable).where(eq(registrationsTable.userId, req.user!.id)).limit(1);
  if (existingUser.length) {
    res.status(409).json({ error: "You have already registered" });
    return;
  }

  const existingTeam = await db.select({ id: registrationsTable.id }).from(registrationsTable).where(eq(registrationsTable.teamName, teamName)).limit(1);
  if (existingTeam.length) {
    res.status(409).json({ error: "Team name already taken" });
    return;
  }

  const registrationId = generateRegistrationId();

  const qrData = JSON.stringify({ registrationId, email: req.user!.email, teamName });
  const qrCode = await QRCode.toDataURL(qrData);

  const [reg] = await db.insert(registrationsTable).values({
    registrationId,
    userId: req.user!.id,
    teamName,
    teamSize: teamSize ?? 1,
    track: track as typeof registrationsTable.$inferInsert["track"],
    memberEmails: memberEmails ?? [],
    experienceLevel: experienceLevel as typeof registrationsTable.$inferInsert["experienceLevel"],
    previousHackathon: previousHackathon ?? false,
    dietaryRestrictions: dietaryRestrictions ?? [],
    tshirtSize: tshirtSize as typeof registrationsTable.$inferInsert["tshirtSize"],
    status: "pending",
    qrCode,
  }).returning();

  const users = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);

  logger.info({ registrationId, userId: req.user!.id }, "Registration created");

  res.status(201).json(formatRegistration(reg, users[0]));
});

router.get("/my", authenticate, async (req: Request, res: Response) => {
  const regs = await db.select().from(registrationsTable).where(eq(registrationsTable.userId, req.user!.id)).limit(1);
  if (!regs.length) {
    res.status(404).json({ error: "No registration found" });
    return;
  }
  const users = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
  res.json(formatRegistration(regs[0], users[0]));
});

router.get("/:id", authenticate, async (req: Request, res: Response) => {
  const id = parseInt(String(req.params.id));
  if (isNaN(id)) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }
  const regs = await db.select().from(registrationsTable).where(eq(registrationsTable.id, id)).limit(1);
  if (!regs.length) {
    res.status(404).json({ error: "Registration not found" });
    return;
  }
  const users = await db.select().from(usersTable).where(eq(usersTable.id, regs[0].userId)).limit(1);
  res.json(formatRegistration(regs[0], users[0]));
});

export { formatRegistration };
export default router;
