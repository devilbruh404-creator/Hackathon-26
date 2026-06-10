import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useCreateRegistration, useGetMyRegistration } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { useToast } from "@/hooks/use-toast";
import { RegistrationInputTrack, RegistrationInputExperienceLevel, RegistrationInputTshirtSize } from "@workspace/api-client-react";
import { QRCodeSVG } from "qrcode.react";

const DOTS = Array.from({ length: 22 }, (_, i) => ({
  top: ((i * 41 + 13) % 100),
  left: ((i * 59 + 9) % 100),
  size: 1.5 + (i % 3) * 0.7,
  opacity: 0.07 + (i % 4) * 0.03,
  gold: i % 3 === 0,
}));

const STEPS = ["Personal Info", "Team Details", "Preferences"];

export default function Register() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: existingReg, isLoading } = useGetMyRegistration();

  const [step, setStep] = useState(1);
  const [teamName, setTeamName] = useState("");
  const [teamSize, setTeamSize] = useState(1);
  const [track, setTrack] = useState<RegistrationInputTrack>("Web_Dev");
  const [memberEmails, setMemberEmails] = useState<string[]>([]);
  const [experienceLevel, setExperienceLevel] = useState<RegistrationInputExperienceLevel>("Beginner");
  const [previousHackathon, setPreviousHackathon] = useState(false);
  const [dietaryRestrictions, setDietaryRestrictions] = useState<string[]>([]);
  const [tshirtSize, setTshirtSize] = useState<RegistrationInputTshirtSize>("M");
  const [codeOfConduct, setCodeOfConduct] = useState(false);
  const [newRegData, setNewRegData] = useState<any>(null);

  const createMutation = useCreateRegistration();

  if (isLoading) {
    return (
      <div className="min-h-screen flex items-center justify-center" style={{ background: "#020d1a" }}>
        <div className="w-8 h-8 rounded-full border-2 border-t-transparent animate-spin" style={{ borderColor: "#FFB81C", borderTopColor: "transparent" }} />
      </div>
    );
  }

  if (existingReg && !newRegData) {
    setLocation("/dashboard");
    return null;
  }

  const handleNext = () => setStep(s => Math.min(s + 1, 4));
  const handleBack = () => setStep(s => Math.max(s - 1, 1));

  const handleSubmit = async () => {
    if (!codeOfConduct) {
      toast({ variant: "destructive", title: "Please accept the Code of Conduct" });
      return;
    }
    try {
      const res = await createMutation.mutateAsync({
        data: {
          teamName, teamSize, track,
          memberEmails: memberEmails.filter(e => e.trim() !== ""),
          experienceLevel, previousHackathon, dietaryRestrictions,
          tshirtSize, codeOfConductAccepted: codeOfConduct,
        }
      });
      setNewRegData(res);
      setStep(4);
    } catch (err: any) {
      toast({ variant: "destructive", title: "Registration failed", description: err.message || "Failed to register" });
    }
  };

  const inputStyle: React.CSSProperties = {
    background: "rgba(255,255,255,0.06)",
    border: "1px solid rgba(255,255,255,0.12)",
    color: "#fff",
    borderRadius: "10px",
  };

  const labelStyle: React.CSSProperties = {
    color: "rgba(255,255,255,0.6)",
    fontSize: "0.78rem",
    fontWeight: 500,
    letterSpacing: "0.04em",
    textTransform: "uppercase",
    marginBottom: "6px",
    display: "block",
  };

  return (
    <div className="min-h-screen flex flex-col" style={{ background: "#020d1a", color: "#fff" }}>

      {/* Background layers */}
      <div className="fixed inset-0 pointer-events-none" style={{ zIndex: 0 }}>
        <div className="absolute inset-0" style={{
          background: "radial-gradient(ellipse 80% 55% at 50% 0%, rgba(0,61,122,0.65) 0%, transparent 70%), radial-gradient(ellipse 50% 40% at 15% 80%, rgba(0,30,70,0.4) 0%, transparent 60%)",
        }} />
        <div className="absolute inset-0" style={{
          backgroundImage: "linear-gradient(rgba(255,184,28,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(255,184,28,0.04) 1px, transparent 1px)",
          backgroundSize: "60px 60px",
        }} />
        <div className="absolute" style={{
          top: "-160px", left: "50%", transform: "translateX(-50%)",
          width: "800px", height: "360px",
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

      {/* Nav */}
      <header className="relative z-10 px-6 lg:px-12 py-5 flex items-center justify-between"
        style={{ borderBottom: "1px solid rgba(255,255,255,0.07)" }}>
        <button onClick={() => setLocation("/")} className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg flex items-center justify-center text-sm font-black"
            style={{ background: "linear-gradient(135deg, #003D7A, #0066cc)", border: "1px solid rgba(255,184,28,0.4)" }}>
            S
          </div>
          <span className="font-bold text-lg tracking-tight" style={{ color: "#FFB81C" }}>SRM Hackathon '26</span>
        </button>
        <button onClick={() => setLocation("/dashboard")}
          className="text-sm font-medium px-4 py-2 rounded-lg"
          style={{ color: "rgba(255,255,255,0.5)", border: "1px solid rgba(255,255,255,0.1)" }}>
          Dashboard
        </button>
      </header>

      {/* Content */}
      <main className="relative z-10 flex-1 flex items-start justify-center px-4 py-12">
        <div className="w-full max-w-2xl">

          {/* Page title */}
          {step < 4 && (
            <div className="text-center mb-8">
              <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full text-xs font-semibold mb-4 tracking-wide"
                style={{ background: "rgba(255,184,28,0.1)", border: "1px solid rgba(255,184,28,0.3)", color: "#FFB81C" }}>
                <span className="w-1.5 h-1.5 rounded-full bg-current" />
                Team Registration
              </div>
              <h1 className="text-3xl sm:text-4xl font-black mb-2" style={{
                background: "linear-gradient(135deg, #fff 40%, rgba(255,255,255,0.6))",
                WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                letterSpacing: "-0.02em",
              }}>
                Register Your Team
              </h1>
              <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>SRM KTR Hackathon 2026 — March 15–16</p>
            </div>
          )}

          {/* Step indicator */}
          {step < 4 && (
            <div className="flex items-center gap-3 mb-8">
              {STEPS.map((label, i) => {
                const idx = i + 1;
                const active = step === idx;
                const done = step > idx;
                return (
                  <div key={label} className="flex items-center gap-3 flex-1">
                    <div className="flex items-center gap-2 shrink-0">
                      <div className="w-7 h-7 rounded-full flex items-center justify-center text-xs font-bold transition-all"
                        style={{
                          background: done ? "#FFB81C" : active ? "rgba(255,184,28,0.2)" : "rgba(255,255,255,0.06)",
                          border: active ? "1.5px solid #FFB81C" : done ? "none" : "1px solid rgba(255,255,255,0.12)",
                          color: done ? "#002244" : active ? "#FFB81C" : "rgba(255,255,255,0.35)",
                        }}>
                        {done ? "✓" : idx}
                      </div>
                      <span className="text-xs font-medium hidden sm:block" style={{
                        color: active ? "#FFB81C" : done ? "rgba(255,255,255,0.6)" : "rgba(255,255,255,0.3)",
                      }}>{label}</span>
                    </div>
                    {i < STEPS.length - 1 && (
                      <div className="flex-1 h-px" style={{
                        background: done ? "rgba(255,184,28,0.5)" : "rgba(255,255,255,0.08)",
                      }} />
                    )}
                  </div>
                );
              })}
            </div>
          )}

          {/* Form card */}
          <div className="rounded-2xl p-8" style={{
            background: "rgba(255,255,255,0.04)",
            border: "1px solid rgba(255,255,255,0.1)",
            boxShadow: "0 0 60px rgba(0,0,0,0.4), inset 0 1px 0 rgba(255,255,255,0.06)",
            backdropFilter: "blur(12px)",
          }}>

            {/* Step 1 — Personal Info */}
            {step === 1 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold mb-1">Personal Information</h2>
                  <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Your details from your account — verify before continuing.</p>
                </div>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
                  {[
                    { label: "Full Name", value: user?.fullName },
                    { label: "Email", value: user?.email },
                    { label: "Phone", value: user?.phone },
                    { label: "Department", value: user?.department },
                  ].map(({ label, value }) => (
                    <div key={label}>
                      <label style={labelStyle}>{label}</label>
                      <div className="px-4 py-3 rounded-xl text-sm font-medium"
                        style={{ background: "rgba(255,255,255,0.04)", border: "1px solid rgba(255,255,255,0.08)", color: "rgba(255,255,255,0.7)" }}>
                        {value || "—"}
                      </div>
                    </div>
                  ))}
                </div>
                <div className="flex justify-end pt-2">
                  <button onClick={handleNext}
                    className="px-6 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-105"
                    style={{ background: "linear-gradient(135deg, #FFB81C, #e09e0c)", color: "#002244", boxShadow: "0 0 20px rgba(255,184,28,0.3)" }}>
                    Next Step →
                  </button>
                </div>
              </div>
            )}

            {/* Step 2 — Team Details */}
            {step === 2 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold mb-1">Team Details</h2>
                  <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Tell us about your team and what you'll be building.</p>
                </div>
                <div className="space-y-5">
                  <div>
                    <label style={labelStyle}>Team Name</label>
                    <Input value={teamName} onChange={e => setTeamName(e.target.value)}
                      placeholder="Awesome Hackers" style={inputStyle}
                      className="focus-visible:ring-yellow-400/40" />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label style={labelStyle}>Team Size</label>
                      <Select value={teamSize.toString()} onValueChange={v => setTeamSize(parseInt(v))}>
                        <SelectTrigger style={inputStyle}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {[1, 2, 3, 4].map(n => (
                            <SelectItem key={n} value={n.toString()}>{n} Member{n > 1 ? "s" : ""}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label style={labelStyle}>Track</label>
                      <Select value={track} onValueChange={(v: RegistrationInputTrack) => setTrack(v)}>
                        <SelectTrigger style={inputStyle}>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Web_Dev">Web Development</SelectItem>
                          <SelectItem value="Mobile_App">Mobile App</SelectItem>
                          <SelectItem value="AI/ML">AI / ML</SelectItem>
                          <SelectItem value="IoT">IoT</SelectItem>
                          <SelectItem value="Blockchain">Blockchain</SelectItem>
                          <SelectItem value="Open_Innovation">Open Innovation</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  {teamSize > 1 && (
                    <div>
                      <label style={labelStyle}>Member Emails</label>
                      <Input
                        placeholder="member1@srmist.edu.in, member2@srmist.edu.in"
                        value={memberEmails.join(", ")}
                        onChange={e => setMemberEmails(e.target.value.split(",").map(s => s.trim()))}
                        style={inputStyle}
                        className="focus-visible:ring-yellow-400/40"
                      />
                      <p className="text-xs mt-1.5" style={{ color: "rgba(255,255,255,0.3)" }}>Comma-separated. Each member must have an account.</p>
                    </div>
                  )}
                </div>
                <div className="flex justify-between pt-2">
                  <button onClick={handleBack}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold"
                    style={{ border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.6)" }}>
                    ← Back
                  </button>
                  <button onClick={handleNext} disabled={!teamName.trim()}
                    className="px-6 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-105 disabled:opacity-40 disabled:scale-100"
                    style={{ background: "linear-gradient(135deg, #FFB81C, #e09e0c)", color: "#002244", boxShadow: "0 0 20px rgba(255,184,28,0.3)" }}>
                    Next Step →
                  </button>
                </div>
              </div>
            )}

            {/* Step 3 — Preferences */}
            {step === 3 && (
              <div className="space-y-6">
                <div>
                  <h2 className="text-lg font-bold mb-1">Preferences</h2>
                  <p className="text-sm" style={{ color: "rgba(255,255,255,0.4)" }}>Final details to complete your registration.</p>
                </div>
                <div className="space-y-5">
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <label style={labelStyle}>Experience Level</label>
                      <Select value={experienceLevel} onValueChange={(v: RegistrationInputExperienceLevel) => setExperienceLevel(v)}>
                        <SelectTrigger style={inputStyle}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="Beginner">Beginner</SelectItem>
                          <SelectItem value="Intermediate">Intermediate</SelectItem>
                          <SelectItem value="Advanced">Advanced</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <label style={labelStyle}>T-Shirt Size</label>
                      <Select value={tshirtSize} onValueChange={(v: RegistrationInputTshirtSize) => setTshirtSize(v)}>
                        <SelectTrigger style={inputStyle}><SelectValue /></SelectTrigger>
                        <SelectContent>
                          <SelectItem value="S">Small</SelectItem>
                          <SelectItem value="M">Medium</SelectItem>
                          <SelectItem value="L">Large</SelectItem>
                          <SelectItem value="XL">Extra Large</SelectItem>
                        </SelectContent>
                      </Select>
                    </div>
                  </div>

                  <div>
                    <label style={labelStyle}>Dietary Restrictions (optional)</label>
                    <Input
                      placeholder="e.g. Vegetarian, Vegan, Peanut Allergy"
                      value={dietaryRestrictions.join(", ")}
                      onChange={e => setDietaryRestrictions(e.target.value.split(",").map(s => s.trim()))}
                      style={inputStyle}
                      className="focus-visible:ring-yellow-400/40"
                    />
                  </div>

                  <div className="flex items-start gap-3 pt-1">
                    <Checkbox id="previousHackathon" checked={previousHackathon}
                      onCheckedChange={(c) => setPreviousHackathon(!!c)}
                      className="mt-0.5 border-white/20 data-[state=checked]:bg-yellow-400 data-[state=checked]:border-yellow-400" />
                    <label htmlFor="previousHackathon" className="text-sm leading-snug cursor-pointer"
                      style={{ color: "rgba(255,255,255,0.7)" }}>
                      I have participated in a hackathon before
                    </label>
                  </div>

                  <div className="rounded-xl p-4" style={{ background: "rgba(255,184,28,0.06)", border: "1px solid rgba(255,184,28,0.2)" }}>
                    <div className="flex items-start gap-3">
                      <Checkbox id="codeOfConduct" checked={codeOfConduct}
                        onCheckedChange={(c) => setCodeOfConduct(!!c)}
                        className="mt-0.5 border-yellow-400/40 data-[state=checked]:bg-yellow-400 data-[state=checked]:border-yellow-400" />
                      <label htmlFor="codeOfConduct" className="text-sm leading-snug cursor-pointer"
                        style={{ color: "rgba(255,255,255,0.8)" }}>
                        I agree to the{" "}
                        <span style={{ color: "#FFB81C", fontWeight: 600 }}>SRM Hackathon Code of Conduct</span>
                        {" "}and Rules. I understand that violations may result in disqualification.
                      </label>
                    </div>
                  </div>
                </div>
                <div className="flex justify-between pt-2">
                  <button onClick={handleBack}
                    className="px-5 py-2.5 rounded-xl text-sm font-semibold"
                    style={{ border: "1px solid rgba(255,255,255,0.15)", color: "rgba(255,255,255,0.6)" }}>
                    ← Back
                  </button>
                  <button onClick={handleSubmit}
                    disabled={createMutation.isPending || !codeOfConduct}
                    className="px-6 py-2.5 rounded-xl text-sm font-bold transition-all hover:scale-105 disabled:opacity-40 disabled:scale-100"
                    style={{ background: "linear-gradient(135deg, #FFB81C, #e09e0c)", color: "#002244", boxShadow: "0 0 20px rgba(255,184,28,0.3)" }}>
                    {createMutation.isPending ? "Submitting…" : "Complete Registration ✓"}
                  </button>
                </div>
              </div>
            )}

            {/* Step 4 — Success */}
            {step === 4 && newRegData && (
              <div className="text-center space-y-6 py-4">
                {/* Animated check */}
                <div className="w-20 h-20 rounded-full flex items-center justify-center mx-auto"
                  style={{ background: "rgba(255,184,28,0.12)", border: "2px solid rgba(255,184,28,0.5)", boxShadow: "0 0 40px rgba(255,184,28,0.2)" }}>
                  <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2.5} stroke="#FFB81C" className="w-10 h-10">
                    <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
                  </svg>
                </div>

                <div>
                  <h1 className="text-3xl font-black mb-2" style={{
                    background: "linear-gradient(135deg, #FFB81C, #ff9900)",
                    WebkitBackgroundClip: "text", WebkitTextFillColor: "transparent",
                  }}>
                    You're In!
                  </h1>
                  <p style={{ color: "rgba(255,255,255,0.6)" }}>
                    Team <strong style={{ color: "#fff" }}>{newRegData.teamName}</strong> has been registered.
                  </p>
                </div>

                {/* Registration ID */}
                <div className="inline-flex flex-col items-center px-6 py-4 rounded-xl"
                  style={{ background: "rgba(255,255,255,0.05)", border: "1px solid rgba(255,255,255,0.1)" }}>
                  <p className="text-xs uppercase tracking-widest mb-1" style={{ color: "rgba(255,255,255,0.4)" }}>Registration ID</p>
                  <p className="font-mono text-2xl font-black" style={{ color: "#FFB81C" }}>{newRegData.registrationId}</p>
                </div>

                {/* QR Code */}
                {newRegData.qrCode && (
                  <div>
                    <p className="text-xs uppercase tracking-widest mb-3" style={{ color: "rgba(255,255,255,0.4)" }}>Your Check-in QR Code</p>
                    <div className="inline-block p-4 rounded-2xl"
                      style={{ background: "#fff", boxShadow: "0 0 40px rgba(255,184,28,0.15)" }}>
                      <QRCodeSVG value={newRegData.qrCode} size={160} />
                    </div>
                    <p className="text-xs mt-2" style={{ color: "rgba(255,255,255,0.3)" }}>Show this at the event entrance for check-in</p>
                  </div>
                )}

                <div className="pt-4">
                  <button onClick={() => setLocation("/dashboard")}
                    className="px-8 py-3 rounded-xl text-sm font-bold transition-all hover:scale-105"
                    style={{ background: "linear-gradient(135deg, #003D7A, #0055aa)", border: "1px solid rgba(255,184,28,0.4)", color: "#fff", boxShadow: "0 0 30px rgba(0,61,122,0.5)" }}>
                    Go to Dashboard →
                  </button>
                </div>
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
