import { Router, type IRouter } from "express";
import healthRouter from "./health";
import authRouter from "./auth";
import registrationsRouter from "./registrations";
import adminRouter from "./admin";
import checkinRouter from "./checkin";
import announcementsRouter from "./announcements";
import eventRouter from "./event";

const router: IRouter = Router();

router.use(healthRouter);
router.use("/auth", authRouter);
router.use("/registrations", registrationsRouter);
router.use("/admin", adminRouter);
router.use("/checkin", checkinRouter);
router.use("/announcements", announcementsRouter);
router.use("/event", eventRouter);

export default router;
