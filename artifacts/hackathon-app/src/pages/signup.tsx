import { useState } from "react";
import { useLocation } from "wouter";
import { useRegisterUser } from "@workspace/api-client-react";
import { useAuth } from "@/lib/auth";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { UserRegisterInputDepartment, UserRegisterInputYearOfStudy } from "@workspace/api-client-react";

const DOTS = Array.from({ length: 18 }, (_, i) => ({
  top: ((i * 43 + 17) % 100),
  left: ((i * 61 + 11) % 100),
  size: 1.4 + (i % 3) * 0.7,
  opacity: 0.06 + (i % 4) * 0.03,
  gold: i % 3 === 0,
}));

export default function Signup() {
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [phone, setPhone] = useState("");
  const [department, setDepartment] = useState<UserRegisterInputDepartment>("CS");
  const [yearOfStudy, setYearOfStudy] = useState<UserRegisterInputYearOfStudy>("1st");

  const [, setLocation] = useLocation();
  const { login } = useAuth();
  const { toast } = useToast();
  const registerMutation = useRegisterUser();

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      const result = await registerMutation.mutateAsync({ data: { fullName, email, password, phone, department, yearOfStudy } });
      login(result.token, result.user);
      setLocation("/register");
    } catch (err: any) {
      toast({ variant: "destructive", title: "Sign up failed", description: err.message || "Something went wrong" });
    }
  };

  const inputStyle: React.CSSProperties = {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    color: "#fff",
    borderRadius: "10px",
  };

  const labelStyle: React.CSSProperties = {
    display: "block",
    fontSize: "0.72rem",
    fontWeight: 600,
    letterSpacing: "0.06em",
    textTransform: "uppercase",
    color: "rgba(255,255,255,0.5)",
    marginBottom: "6px",
  };

  return (
    <div className="min-h-screen flex flex-col items-center justify-center px-4 py-12" style={{ background: "#020d1a", color: "#fff" }}>

      {/* Background */}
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
      <div className="relative z-10 w-full max-w-md rounded-2xl p-8" style={{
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
          }}>Create Account</h2>
          <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Join SRM KTR Hackathon 2026</p>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-4">
            <div className="col-span-2">
              <label style={labelStyle}>Full Name</label>
              <Input value={fullName} onChange={e => setFullName(e.target.value)}
                placeholder="Priya Sharma" required style={inputStyle}
                className="focus-visible:ring-yellow-400/40 placeholder:text-white/20" />
            </div>
            <div className="col-span-2">
              <label style={labelStyle}>Email</label>
              <Input type="email" value={email} onChange={e => setEmail(e.target.value)}
                placeholder="you@srmist.edu.in" required style={inputStyle}
                className="focus-visible:ring-yellow-400/40 placeholder:text-white/20" />
            </div>
            <div>
              <label style={labelStyle}>Password</label>
              <Input type="password" value={password} onChange={e => setPassword(e.target.value)}
                placeholder="••••••••" required minLength={6} style={inputStyle}
                className="focus-visible:ring-yellow-400/40 placeholder:text-white/20" />
            </div>
            <div>
              <label style={labelStyle}>Phone</label>
              <Input type="tel" value={phone} onChange={e => setPhone(e.target.value)}
                placeholder="9876543210" required style={inputStyle}
                className="focus-visible:ring-yellow-400/40 placeholder:text-white/20" />
            </div>
            <div>
              <label style={labelStyle}>Department</label>
              <Select value={department} onValueChange={(v: UserRegisterInputDepartment) => setDepartment(v)}>
                <SelectTrigger style={inputStyle}>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="CS">Computer Science</SelectItem>
                  <SelectItem value="IT">Information Technology</SelectItem>
                  <SelectItem value="EC">Electronics & Communication</SelectItem>
                  <SelectItem value="Mechanical">Mechanical</SelectItem>
                  <SelectItem value="Civil">Civil</SelectItem>
                  <SelectItem value="Others">Others</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <label style={labelStyle}>Year</label>
              <Select value={yearOfStudy} onValueChange={(v: UserRegisterInputYearOfStudy) => setYearOfStudy(v)}>
                <SelectTrigger style={inputStyle}>
                  <SelectValue placeholder="Select" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="1st">1st Year</SelectItem>
                  <SelectItem value="2nd">2nd Year</SelectItem>
                  <SelectItem value="3rd">3rd Year</SelectItem>
                  <SelectItem value="4th">4th Year</SelectItem>
                  <SelectItem value="Alumni">Alumni</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="pt-2">
            <button type="submit" disabled={registerMutation.isPending}
              className="w-full py-3 rounded-xl text-sm font-bold transition-all hover:scale-[1.02] disabled:opacity-50 disabled:scale-100"
              style={{
                background: "linear-gradient(135deg, #FFB81C, #e09e0c)",
                color: "#002244",
                boxShadow: "0 0 24px rgba(255,184,28,0.35)",
              }}>
              {registerMutation.isPending ? "Creating account…" : "Create Account"}
            </button>
          </div>
        </form>

        <div className="mt-6 text-center">
          <span className="text-sm" style={{ color: "rgba(255,255,255,0.35)" }}>Already have an account? </span>
          <button onClick={() => setLocation("/login")}
            className="text-sm font-semibold hover:opacity-80"
            style={{ color: "#FFB81C" }}>
            Sign in →
          </button>
        </div>
      </div>
    </div>
  );
}
