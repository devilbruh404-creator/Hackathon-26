import { useState } from "react";
import { useLocation } from "wouter";
import { useLoginUser } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";

const DOTS = Array.from({ length: 18 }, (_, i) => ({
  top: ((i * 43 + 17) % 100),
  left: ((i * 61 + 11) % 100),
  size: 1.4 + (i % 3) * 0.7,
  opacity: 0.06 + (i % 4) * 0.03,
  gold: i % 3 === 0,
}));

export default function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const loginMutation = useLoginUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await loginMutation.mutateAsync({ data: { email, password } });
      login(result.token, result.user);
      setLocation(result.user.role === "admin" ? "/admin" : "/dashboard");
    } catch (err: any) {
      toast({ variant: "destructive", title: "Login failed", description: err.message || "Invalid credentials" });
    }
  };

  const inputStyle: React.CSSProperties = {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    color: "#fff",
    borderRadius: "10px",
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4" style={{ background: "#020d1a", color: "#fff" }}>

      {/* Background layers */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(0,61,122,0.65) 0%, transparent 70%)",
        }} />
        <div className="absolute inset-0" style={{
          backgroundImage: "linear-gradient(rgba(255,184,28,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,184,28,0.04) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }} />
        <div className="absolute" style={{
          top: "-160px", left: "50%", transform: "translateX(-50%)",
          width: "700px", height: "340px",
          background: "radial-gradient(ellipse, rgba(255,184,28,0.1) 0%, transparent 70%)",
        }} />
        {DOTS.map((d, i) => (
          <div key={i} className="absolute rounded-full" style={{
            top: `${d.top}%`, left: `${d.left}%`,
            width: `${d.size}px`, height: `${d.size}px`,
            background: d.gold ? "#FFB81C" : "#60a5fa",
            opacity: d.opacity,
          }} />
        ))}
      </div>

      {/* Logo */}
      <button onClick={() => setLocation("/")} className="relative z-10 flex items-center gap-2 mb-8">
        <div className="w-9 h-9 rounded-xl flex items-center justify-center text-sm font-black"
          style={{ background: "linear-gradient(135deg, #003D7A, #0066cc)", border: "1px solid rgba(255,184,28,0.4)" }}>
          S
        </div>
        <span className="font-bold text-lg tracking-tight" style={{ color: "#FFB81C" }}>SRM Hackathon '26</span>
      </button>

      {/* Card */}
      <div className="relative z-10 w-full max-w-sm rounded-2xl p-8" style={{
        background: "rgba(255,255,255,0.04)",
        border: "1px solid rgba(255,255,255,0.1)",
        boxShadow: "0 0 60px rgba(0,0,0,0.5), inset 0 1px 0 rgba(255,255,255,0.06)",
        backdropFilter: "blur(12px)",
      }}>
        <div className="text-center mb-7">
          <h2 className="text-2xl font-black mb-1" style={{
            background: "linear-gradient(135deg, #fff 40%, rgba(255,255,255,0.6))",
            WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
            letterSpacing: "-0.02em",
          }}>Welcome Back</h2>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Sign in to your hackathon account</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest mb-1.5"
              style={{ color: "rgba(255,255,255,0.5)" }}>Email</label>
            <Input id="email" type="email" value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="you@srmist.edu.in"
              required style={inputStyle}
              className="focus-visible:ring-yellow-400/40 placeholder:text-white/20" />
          </div>
          <div>
            <label className="block text-xs font-semibold uppercase tracking-widest mb-1.5"
              style={{ color: "rgba(255,255,255,0.5)" }}>Password</label>
            <Input id="password" type="password" value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required style={inputStyle}
              className="focus-visible:ring-yellow-400/40 placeholder:text-white/20" />
          </div>

          <div className="pt-2">
            <button type="submit" disabled={loginMutation.isPending}
              className="w-full py-3 rounded-xl text-sm font-bold transition-all hover:scale-[1.02] disabled:opacity-50 disabled:scale-100"
              style={{
                background: "linear-gradient(135deg, #FFB81C, #e09e0c)",
                color: "#002244",
                boxShadow: "0 0 24px rgba(255,184,28,0.35)",
              }}>
              {loginMutation.isPending ? "Signing in…" : "Sign In"}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <span className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>No account? </span>
          <button onClick={() => setLocation("/signup")}
            className="text-sm font-semibold transition-colors hover:opacity-80"
            style={{ color: "#FFB81C" }}>
            Create one →
          </button>
        </div>
      </div>
    </div>
  );
}
