import { Router, Request, Response } from "express";
import bcrypt from "bcryptjs";
import { db, usersTable } from "@workspace/db";
import { eq } from "drizzle-orm";
import { RegisterUserBody, LoginUserBody } from "@workspace/api-zod";
import { signToken, authenticate } from "../middlewares/auth";
import { logger } from "../lib/logger";

const router = Router();

router.post("/register", async (req: Request, res: Response) => {
  const parsed = RegisterUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed: " + parsed.error.message });
    return;
  }

  const { email, password, fullName, phone, registrationNumber, department, yearOfStudy } = parsed.data;

  const existing = await db.select({ id: usersTable.id }).from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (existing.length) {
    res.status(409).json({ error: "Email already registered" });
    return;
  }

  const hashedPassword = await bcrypt.hash(password, 10);

  const [user] = await db.insert(usersTable).values({
    email,
    hashedPassword,
    fullName,
    phone: phone ?? null,
    registrationNumber: registrationNumber ?? null,
    department: (department as typeof usersTable.$inferInsert["department"]) ?? null,
    yearOfStudy: (yearOfStudy as typeof usersTable.$inferInsert["yearOfStudy"]) ?? null,
    role: "participant",
  }).returning();

  const token = signToken({ userId: user.id, email: user.email, role: user.role });

  logger.info({ userId: user.id }, "User registered");

  res.status(201).json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      registrationNumber: user.registrationNumber,
      department: user.department,
      yearOfStudy: user.yearOfStudy,
      role: user.role,
      createdAt: user.createdAt,
    },
    token,
  });
});

router.post("/login", async (req: Request, res: Response) => {
  const parsed = LoginUserBody.safeParse(req.body);
  if (!parsed.success) {
    res.status(400).json({ error: "Validation failed" });
    return;
  }

  const { email, password } = parsed.data;

  const users = await db.select().from(usersTable).where(eq(usersTable.email, email)).limit(1);
  if (!users.length) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const user = users[0];
  const valid = await bcrypt.compare(password, user.hashedPassword);
  if (!valid) {
    res.status(401).json({ error: "Invalid credentials" });
    return;
  }

  const token = signToken({ userId: user.id, email: user.email, role: user.role });

  logger.info({ userId: user.id }, "User logged in");

  res.json({
    user: {
      id: user.id,
      email: user.email,
      fullName: user.fullName,
      phone: user.phone,
      registrationNumber: user.registrationNumber,
      department: user.department,
      yearOfStudy: user.yearOfStudy,
      role: user.role,
      createdAt: user.createdAt,
    },
    token,
  });
});

router.get("/me", authenticate, async (req: Request, res: Response) => {
  const users = await db.select().from(usersTable).where(eq(usersTable.id, req.user!.id)).limit(1);
  if (!users.length) {
    res.status(404).json({ error: "User not found" });
    return;
  }
  const user = users[0];
  res.json({
    id: user.id,
    email: user.email,
    fullName: user.fullName,
    phone: user.phone,
    registrationNumber: user.registrationNumber,
    department: user.department,
    yearOfStudy: user.yearOfStudy,
    role: user.role,
    createdAt: user.createdAt,
  });
});

router.post("/logout", (_req: Request, res: Response) => {
  res.json({ message: "Logged out successfully" });
});

export default router;
