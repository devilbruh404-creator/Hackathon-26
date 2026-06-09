import { useState, useEffect } from "react";
import { useLocation } from "wouter";
import { Button } from "@/components/ui/button";
import { useGetEventInfo } from "@workspace/api-client-react";

const EVENT_DATE = new Date("2025-03-15T09:00:00+05:30");

function Countdown() {
  const [timeLeft, setTimeLeft] = useState({ days: 0, hours: 0, minutes: 0, seconds: 0 });

  useEffect(() => {
    function calc() {
      const diff = EVENT_DATE.getTime() - Date.now();
      if (diff <= 0) return;
      setTimeLeft({
        days: Math.floor(diff / 86400000),
        hours: Math.floor((diff % 86400000) / 3600000),
        minutes: Math.floor((diff % 3600000) / 60000),
        seconds: Math.floor((diff % 60000) / 1000),
      });
    }
    calc();
    const id = setInterval(calc, 1000);
    return () => clearInterval(id);
  }, []);

  const units = [
    { label: "Days", value: timeLeft.days },
    { label: "Hours", value: timeLeft.hours },
    { label: "Minutes", value: timeLeft.minutes },
    { label: "Seconds", value: timeLeft.seconds },
  ];

  return (
    <div className="flex gap-3 justify-center flex-wrap">
      {units.map(({ label, value }) => (
        <div key={label} className="flex flex-col items-center">
          <div
            className="w-20 h-20 rounded-xl flex items-center justify-center text-3xl font-black tabular-nums"
            style={{
              background: "rgba(255,184,28,0.12)",
              border: "1.5px solid rgba(255,184,28,0.4)",
              color: "#FFB81C",
              boxShadow: "0 0 24px rgba(255,184,28,0.18)",
            }}
          >
            {String(value).padStart(2, "0")}
          </div>
          <span className="text-xs mt-1.5 font-medium tracking-widest uppercase" style={{ color: "rgba(255,255,255,0.45)" }}>
            {label}
          </span>
        </div>
      ))}
    </div>
  );
}

const TRACKS = [
  { name: "AI / ML", icon: "◈", color: "#60a5fa" },
  { name: "Web Dev", icon: "◉", color: "#34d399" },
  { name: "Mobile App", icon: "◎", color: "#a78bfa" },
  { name: "IoT", icon: "◆", color: "#fb923c" },
  { name: "Blockchain", icon: "◇", color: "#f472b6" },
  { name: "Open Innovation", icon: "◈", color: "#facc15" },
];

const STATS = [
  { label: "Prize Pool", value: "₹1,00,000+" },
  { label: "Participants", value: "500+" },
  { label: "Hours", value: "24" },
  { label: "Tracks", value: "6" },
];

// Deterministic "particle" dots via static positions
const DOTS = Array.from({ length: 28 }, (_, i) => ({
  top: ((i * 37 + 11) % 100),
  left: ((i * 53 + 7) % 100),
  size: 1.5 + (i % 3) * 0.8,
  opacity: 0.08 + (i % 5) * 0.04,
}));

export default function Home() {
  const [, setLocation] = useLocation();
  const { data: eventInfo } = useGetEventInfo();

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#020d1a", color: "#fff" }}>

      {/* Ambient background layers */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        {/* Deep gradient */}
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse 80% 60% at 50% 0%, rgba(0,61,122,0.7) 0%, transparent 70%), radial-gradient(ellipse 60% 40% at 80% 80%, rgba(0,30,70,0.5) 0%, transparent 60%)",
        }} />

        {/* Subtle grid */}
        <div className="absolute inset-0" style={{
          backgroundImage: "linear-gradient(rgba(255,184,28,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,184,28,0.04) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }} />

        {/* Gold accent glow top */}
        <div className="absolute" style={{
          top: "-180px", left: "50%", transform: "translateX(-50%)",
          width: "900px", height: "400px",
          background: "radial-gradient(ellipse, rgba(255,184,28,0.12) 0%, transparent 70%)",
        }} />

        {/* Floating dots */}
        {DOTS.map((d, i) => (
          <div key={i} className="absolute rounded-full" style={{
            top: `${d.top}%`, left: `${d.left}%`,
            width: `${d.size}px`, height: `${d.size}px`,
            background: i % 3 === 0 ? "#FFB81C" : "#60a5fa",
            opacity: d.opacity,
          }} />
        ))}
      </div>

      {/* Nav */}
      <header className="relative z-10 px-6 lg:px-12 py-5 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black"
            style={{ background: "linear-gradient(135deg, #003D7A, #0066cc)", border: "1px solid rgba(255,184,28,0.4)" }}>
            S
          </div>
          <span className="font-bold text-lg tracking-tight" style={{ color: "#FFB81C" }}>SRM Hackathon '25</span>
        </div>
        <nav className="flex items-center gap-2">
          <button
            onClick={() => setLocation("/login")}
            className="text-sm font-medium px-4 py-2 rounded-lg transition-colors"
            style={{ color: "rgba(255,255,255,0.65)" }}
          >
            Login
          </button>
          <button
            onClick={() => setLocation("/register")}
            className="text-sm font-semibold px-5 py-2 rounded-lg transition-all"
            style={{
              background: "linear-gradient(135deg, #FFB81C, #e09e0c)",
              color: "#002244",
              boxShadow: "0 0 20px rgba(255,184,28,0.35)",
            }}
          >
            Register Now
          </button>
        </nav>
      </header>

      {/* Hero */}
      <main className="relative z-10 flex-1 flex flex-col items-center justify-center px-6 py-20 text-center">
        {/* Badge */}
        <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-8 tracking-wide"
          style={{
            background: "rgba(255,184,28,0.1)",
            border: "1px solid rgba(255,184,28,0.3)",
            color: "#FFB81C",
          }}>
          <span className="w-1.5 h-1.5 rounded-full bg-current animate-pulse" />
          {eventInfo?.registrationOpen ? "Registrations Open" : "Coming Soon"} — {eventInfo?.date ?? "March 15–16, 2025"}
        </div>

        <h1 className="text-5xl sm:text-6xl lg:text-7xl font-black leading-tight mb-6 max-w-4xl"
          style={{ letterSpacing: "-0.03em" }}>
          <span style={{
            background: "linear-gradient(135deg, #fff 30%, rgba(255,255,255,0.7))",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>Build.</span>
          {" "}
          <span style={{
            background: "linear-gradient(135deg, #FFB81C, #ff9900)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>Innovate.</span>
          {" "}
          <span style={{
            background: "linear-gradient(135deg, #60a5fa, #3b82f6)",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
          }}>Win.</span>
        </h1>

        <p className="text-lg sm:text-xl max-w-2xl mb-4 leading-relaxed"
          style={{ color: "rgba(255,255,255,0.6)" }}>
          SRM Kattankulathur's flagship 24-hour hackathon. 500+ builders competing across 6 tracks
          for{" "}
          <span style={{ color: "#FFB81C", fontWeight: 700 }}>₹1,00,000+</span> in prizes.
        </p>

        <p className="text-sm mb-12" style={{ color: "rgba(255,255,255,0.35)" }}>
          {eventInfo?.venue ?? "SRM Institute of Science and Technology, Kattankulathur, Chennai"}
        </p>

        {/* CTA Buttons */}
        <div className="flex flex-wrap gap-4 justify-center mb-16">
          <button
            onClick={() => setLocation("/register")}
            className="px-8 py-4 rounded-xl text-base font-bold transition-all hover:scale-105 active:scale-100"
            style={{
              background: "linear-gradient(135deg, #003D7A, #0055aa)",
              border: "1px solid rgba(255,184,28,0.5)",
              boxShadow: "0 0 40px rgba(0,61,122,0.6), inset 0 1px 0 rgba(255,255,255,0.1)",
              color: "#fff",
            }}
          >
            Register Your Team
          </button>
          <button
            onClick={() => setLocation("/login")}
            className="px-8 py-4 rounded-xl text-base font-semibold transition-all hover:scale-105 active:scale-100"
            style={{
              background: "rgba(255,255,255,0.05)",
              border: "1px solid rgba(255,255,255,0.15)",
              color: "rgba(255,255,255,0.8)",
            }}
          >
            View Dashboard
          </button>
        </div>

        {/* Countdown */}
        <div className="mb-16">
          <p className="text-xs font-semibold tracking-widest uppercase mb-4" style={{ color: "rgba(255,255,255,0.3)" }}>
            Event Starts In
          </p>
          <Countdown />
        </div>

        {/* Stats bar */}
        <div className="w-full max-w-2xl grid grid-cols-2 sm:grid-cols-4 gap-px mb-20 rounded-2xl overflow-hidden"
          style={{ border: "1px solid rgba(255,255,255,0.08)" }}>
          {STATS.map((s) => (
            <div key={s.label} className="flex flex-col items-center py-5 px-4"
              style={{ background: "rgba(255,255,255,0.03)" }}>
              <span className="text-2xl font-black" style={{ color: "#FFB81C" }}>{s.value}</span>
              <span className="text-xs mt-1 font-medium tracking-wide uppercase"
                style={{ color: "rgba(255,255,255,0.4)" }}>{s.label}</span>
            </div>
          ))}
        </div>

        {/* Tracks */}
        <div className="w-full max-w-3xl">
          <p className="text-xs font-semibold tracking-widest uppercase mb-5" style={{ color: "rgba(255,255,255,0.3)" }}>
            Compete Across 6 Tracks
          </p>
          <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
            {TRACKS.map((t) => (
              <div key={t.name}
                className="flex items-center gap-3 px-4 py-3 rounded-xl transition-all hover:scale-[1.02]"
                style={{
                  background: "rgba(255,255,255,0.04)",
                  border: "1px solid rgba(255,255,255,0.08)",
                }}>
                <span className="text-xl" style={{ color: t.color }}>{t.icon}</span>
                <span className="text-sm font-semibold" style={{ color: "rgba(255,255,255,0.8)" }}>{t.name}</span>
              </div>
            ))}
          </div>
        </div>
      </main>

      {/* Footer strip */}
      <footer className="relative z-10 py-5 text-center text-xs"
        style={{ borderTop: "1px solid rgba(255,255,255,0.07)", color: "rgba(255,255,255,0.25)" }}>
        SRM Institute of Science and Technology, Kattankulathur &mdash; Hackathon 2025
      </footer>
    </div>
  );
}
