import { Router, Request, Response } from "express";

const router = Router();

router.get("/", (_req: Request, res: Response) => {
  res.json({
    name: "SRM KTR Hackathon 2025",
    date: "March 15-16, 2025",
    venue: "SRM Institute of Science and Technology, Kattankulathur, Chennai",
    prizePoll: "₹1,00,000+",
    registrationOpen: true,
    registrationDeadline: "2025-03-10",
    tracks: ["Web Dev", "Mobile App", "AI/ML", "IoT", "Blockchain", "Open Innovation"],
    description: "Join SRM KTR's flagship 24-hour hackathon — where 500+ brilliant minds come together to build, innovate, and compete for India's most prestigious college hackathon prizes.",
  });
});

export default router;
