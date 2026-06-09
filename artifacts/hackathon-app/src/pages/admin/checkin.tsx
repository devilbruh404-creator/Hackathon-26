import { useState } from "react";
import AdminLayout from "@/components/AdminLayout";
import { useGetCheckinReport, useManualCheckin } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { useToast } from "@/hooks/use-toast";
import { useQueryClient } from "@tanstack/react-query";
import { BarChart, Bar, XAxis, YAxis, Tooltip, ResponsiveContainer } from "recharts";

export default function AdminCheckin() {
  const [identifier, setIdentifier] = useState("");
  const { data: report, refetch } = useGetCheckinReport();
  const checkinMutation = useManualCheckin();
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const handleCheckin = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!identifier.trim()) return;

    try {
      const isEmail = identifier.includes("@");
      const payload = isEmail ? { email: identifier } : { registrationId: identifier };
      
      const res = await checkinMutation.mutateAsync({ data: payload });
      
      toast({
        title: "Check-in Successful",
        description: `${res.registration.teamName} has been checked in.`,
      });
      
      setIdentifier("");
      refetch();
      queryClient.invalidateQueries({ queryKey: ["adminStats"] });
    } catch (err: any) {
      toast({
        variant: "destructive",
        title: "Check-in Failed",
        description: err.message || "Could not check in.",
      });
    }
  };

  return (
    <AdminLayout>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-8">
        <div className="space-y-6">
          <div className="bg-card p-6 rounded-lg shadow-sm border">
            <h2 className="text-xl font-bold mb-4">Manual Check-in</h2>
            <form onSubmit={handleCheckin} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="identifier">Registration ID or Email</Label>
                <Input 
                  id="identifier" 
                  value={identifier} 
                  onChange={(e) => setIdentifier(e.target.value)} 
                  placeholder="e.g. REG-12345 or user@example.com"
                  required
                />
              </div>
              <Button type="submit" className="w-full" disabled={checkinMutation.isPending}>
                {checkinMutation.isPending ? "Checking in..." : "Check In"}
              </Button>
            </form>
          </div>

          <div className="bg-card p-6 rounded-lg shadow-sm border">
            <h2 className="text-xl font-bold mb-4">Check-in Stats</h2>
            {report && (
              <div className="space-y-4">
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-muted-foreground">Total Expected</span>
                  <span className="font-bold">{report.total}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-muted-foreground">Checked In</span>
                  <span className="font-bold text-green-600">{report.checkedIn}</span>
                </div>
                <div className="flex justify-between items-center pb-2 border-b">
                  <span className="text-muted-foreground">Turnout</span>
                  <span className="font-bold text-primary">{Math.round(report.percentage)}%</span>
                </div>
              </div>
            )}
          </div>
        </div>

        <div className="bg-card p-6 rounded-lg shadow-sm border">
          <h2 className="text-xl font-bold mb-4">Check-ins by Track</h2>
          {report?.byTrack && report.byTrack.length > 0 ? (
            <div className="h-[400px]">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={report.byTrack} layout="vertical" margin={{ left: 40 }}>
                  <XAxis type="number" hide />
                  <YAxis dataKey="label" type="category" axisLine={false} tickLine={false} fontSize={12} />
                  <Tooltip />
                  <Bar dataKey="value" fill="var(--color-primary)" radius={[0, 4, 4, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          ) : (
            <div className="h-[400px] flex items-center justify-center text-muted-foreground">
              No check-in data yet.
            </div>
          )}
        </div>
      </div>
    </AdminLayout>
  );
}
