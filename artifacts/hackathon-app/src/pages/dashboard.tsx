import { useState } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { useGetMyRegistration, useListAnnouncements } from "@workspace/api-client-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { QRCodeSVG } from "qrcode.react";

export default function Dashboard() {
  const { user, logout } = useAuth();
  const [, setLocation] = useLocation();
  const { data: registration, isLoading } = useGetMyRegistration();
  const { data: announcements } = useListAnnouncements();

  if (isLoading) {
    return <div className="p-8 text-center">Loading...</div>;
  }

  const getStatusColor = (status: string) => {
    switch (status) {
      case "pending": return "bg-orange-500";
      case "confirmed": return "bg-green-500";
      case "rejected": return "bg-red-500";
      case "checked_in": return "bg-blue-500";
      default: return "bg-gray-500";
    }
  };

  return (
    <div className="min-h-screen bg-muted/20">
      <header className="bg-primary text-primary-foreground p-6 shadow-md flex justify-between items-center">
        <div>
          <h1 className="text-2xl font-bold">Participant Dashboard</h1>
          <p className="text-primary-foreground/80">Welcome back, {user?.fullName}</p>
        </div>
        <Button variant="outline" className="text-foreground" onClick={() => {
          logout();
          setLocation("/login");
        }}>Logout</Button>
      </header>

      <main className="max-w-6xl mx-auto p-6 grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="md:col-span-2 space-y-6">
          <div className="bg-card rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold mb-4">Registration Status</h2>
            {registration ? (
              <div className="space-y-4">
                <div className="flex items-center gap-4">
                  <span className="font-medium text-muted-foreground">Status:</span>
                  <Badge className={getStatusColor(registration.status)}>{registration.status.toUpperCase()}</Badge>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <span className="text-sm text-muted-foreground">Team Name</span>
                    <p className="font-semibold">{registration.teamName}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Track</span>
                    <p className="font-semibold">{registration.track}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Registration ID</span>
                    <p className="font-mono bg-muted px-2 py-1 rounded text-sm">{registration.registrationId}</p>
                  </div>
                  <div>
                    <span className="text-sm text-muted-foreground">Team Size</span>
                    <p className="font-semibold">{registration.teamSize || 1}</p>
                  </div>
                </div>
              </div>
            ) : (
              <div className="text-center py-8">
                <p className="text-muted-foreground mb-4">You haven't registered for the hackathon yet.</p>
                <Button onClick={() => setLocation("/register")}>Register Now</Button>
              </div>
            )}
          </div>

          <div className="bg-card rounded-lg shadow-sm border p-6">
            <h2 className="text-xl font-semibold mb-4">Announcements</h2>
            <div className="space-y-4">
              {announcements?.length ? announcements.map(ann => (
                <div key={ann.id} className="border-b pb-4 last:border-0">
                  <h3 className="font-semibold">{ann.title}</h3>
                  <p className="text-sm text-muted-foreground mt-1">{ann.content}</p>
                  <span className="text-xs text-muted-foreground mt-2 block">{new Date(ann.createdAt).toLocaleDateString()}</span>
                </div>
              )) : (
                <p className="text-muted-foreground">No announcements yet.</p>
              )}
            </div>
          </div>
        </div>

        <div className="space-y-6">
          {registration?.qrCode && (
            <div className="bg-card rounded-lg shadow-sm border p-6 text-center">
              <h2 className="text-lg font-semibold mb-4">Check-in QR Code</h2>
              <div className="flex justify-center p-4 bg-white rounded-lg inline-block mx-auto border">
                <QRCodeSVG value={registration.qrCode} size={200} />
              </div>
              <p className="text-sm text-muted-foreground mt-4">Show this at the registration desk</p>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
