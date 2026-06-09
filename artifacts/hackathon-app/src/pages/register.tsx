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

export default function Register() {
  const { user } = useAuth();
  const [, setLocation] = useLocation();
  const { toast } = useToast();
  const { data: existingReg, isLoading } = useGetMyRegistration();
  
  const [step, setStep] = useState(1);
  
  // Form state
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

  if (isLoading) return <div className="p-8 text-center">Loading...</div>;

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
          teamName,
          teamSize,
          track,
          memberEmails: memberEmails.filter(e => e.trim() !== ""),
          experienceLevel,
          previousHackathon,
          dietaryRestrictions,
          tshirtSize,
          codeOfConductAccepted: codeOfConduct,
        }
      });
      setNewRegData(res);
      setStep(4);
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Registration failed",
        description: err.message || "Failed to register"
      });
    }
  };

  return (
    <div className="min-h-screen bg-muted/20 py-12 px-4">
      <div className="max-w-2xl mx-auto bg-card rounded-lg shadow-sm border p-8">
        {step < 4 && (
          <div className="mb-8">
            <h1 className="text-3xl font-bold text-primary mb-2">Hackathon Registration</h1>
            <div className="flex gap-2">
              {[1, 2, 3].map(i => (
                <div key={i} className={`h-2 flex-1 rounded ${step >= i ? 'bg-primary' : 'bg-muted'}`} />
              ))}
            </div>
            <p className="text-sm text-muted-foreground mt-2">Step {step} of 3</p>
          </div>
        )}

        {step === 1 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Personal Information</h2>
            <p className="text-muted-foreground text-sm">Please verify your details below.</p>
            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label>Full Name</Label>
                <Input disabled value={user?.fullName || ""} />
              </div>
              <div>
                <Label>Email</Label>
                <Input disabled value={user?.email || ""} />
              </div>
              <div>
                <Label>Phone</Label>
                <Input disabled value={user?.phone || ""} />
              </div>
              <div>
                <Label>Department</Label>
                <Input disabled value={user?.department || ""} />
              </div>
            </div>
            <div className="flex justify-end pt-4">
              <Button onClick={handleNext}>Next Step</Button>
            </div>
          </div>
        )}

        {step === 2 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Team Details</h2>
            <div className="space-y-4">
              <div>
                <Label>Team Name</Label>
                <Input value={teamName} onChange={e => setTeamName(e.target.value)} placeholder="Awesome Hackers" />
              </div>
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Team Size</Label>
                  <Select value={teamSize.toString()} onValueChange={v => setTeamSize(parseInt(v))}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      {[1, 2, 3, 4].map(n => (
                        <SelectItem key={n} value={n.toString()}>{n} Member{n > 1 ? 's' : ''}</SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Track</Label>
                  <Select value={track} onValueChange={(v: RegistrationInputTrack) => setTrack(v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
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
                  <Label>Member Emails (comma separated)</Label>
                  <Input 
                    placeholder="member1@srmist.edu.in, member2@srmist.edu.in" 
                    value={memberEmails.join(", ")} 
                    onChange={e => setMemberEmails(e.target.value.split(",").map(s => s.trim()))} 
                  />
                  <p className="text-xs text-muted-foreground mt-1">Make sure they have created an account.</p>
                </div>
              )}
            </div>
            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={handleBack}>Back</Button>
              <Button onClick={handleNext} disabled={!teamName.trim()}>Next Step</Button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="space-y-6">
            <h2 className="text-xl font-semibold">Preferences</h2>
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Experience Level</Label>
                  <Select value={experienceLevel} onValueChange={(v: RegistrationInputExperienceLevel) => setExperienceLevel(v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="Beginner">Beginner</SelectItem>
                      <SelectItem value="Intermediate">Intermediate</SelectItem>
                      <SelectItem value="Advanced">Advanced</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>T-Shirt Size</Label>
                  <Select value={tshirtSize} onValueChange={(v: RegistrationInputTshirtSize) => setTshirtSize(v)}>
                    <SelectTrigger><SelectValue /></SelectTrigger>
                    <SelectContent>
                      <SelectItem value="S">Small</SelectItem>
                      <SelectItem value="M">Medium</SelectItem>
                      <SelectItem value="L">Large</SelectItem>
                      <SelectItem value="XL">Extra Large</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
              </div>
              
              <div className="flex items-center space-x-2">
                <Checkbox id="previousHackathon" checked={previousHackathon} onCheckedChange={(c) => setPreviousHackathon(!!c)} />
                <label htmlFor="previousHackathon" className="text-sm font-medium">I have participated in a hackathon before.</label>
              </div>

              <div>
                <Label>Dietary Restrictions</Label>
                <Input 
                  placeholder="e.g. Vegetarian, Vegan, Peanut Allergy (comma separated)" 
                  value={dietaryRestrictions.join(", ")} 
                  onChange={e => setDietaryRestrictions(e.target.value.split(",").map(s => s.trim()))} 
                />
              </div>

              <div className="flex items-center space-x-2 pt-4">
                <Checkbox id="codeOfConduct" checked={codeOfConduct} onCheckedChange={(c) => setCodeOfConduct(!!c)} />
                <label htmlFor="codeOfConduct" className="text-sm font-medium text-destructive">
                  I agree to the SRM Hackathon Code of Conduct and Rules.
                </label>
              </div>
            </div>
            <div className="flex justify-between pt-4">
              <Button variant="outline" onClick={handleBack}>Back</Button>
              <Button onClick={handleSubmit} disabled={createMutation.isPending || !codeOfConduct}>
                {createMutation.isPending ? "Submitting..." : "Complete Registration"}
              </Button>
            </div>
          </div>
        )}

        {step === 4 && newRegData && (
          <div className="text-center space-y-6">
            <div className="w-16 h-16 bg-green-100 text-green-600 rounded-full flex items-center justify-center mx-auto mb-4">
              <svg xmlns="http://www.w3.org/2000/svg" fill="none" viewBox="0 0 24 24" strokeWidth={2} stroke="currentColor" className="w-8 h-8">
                <path strokeLinecap="round" strokeLinejoin="round" d="m4.5 12.75 6 6 9-13.5" />
              </svg>
            </div>
            <h1 className="text-3xl font-bold text-primary">Registration Successful!</h1>
            <p className="text-muted-foreground">Your team <strong>{newRegData.teamName}</strong> is registered.</p>
            
            <div className="bg-muted p-4 rounded-lg inline-block mx-auto">
              <p className="text-sm mb-1">Registration ID</p>
              <p className="font-mono text-xl font-bold">{newRegData.registrationId}</p>
            </div>

            {newRegData.qrCode && (
              <div className="mt-6">
                <p className="text-sm mb-2 text-muted-foreground">Your Check-in QR Code</p>
                <div className="inline-block p-4 bg-white rounded-lg border">
                  <QRCodeSVG value={newRegData.qrCode} size={150} />
                </div>
              </div>
            )}

            <div className="pt-8">
              <Button onClick={() => setLocation("/dashboard")} size="lg">Go to Dashboard</Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
