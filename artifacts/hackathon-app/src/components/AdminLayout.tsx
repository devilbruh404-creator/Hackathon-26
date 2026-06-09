import { Link, useLocation } from "wouter";
import { useAuth } from "@/lib/auth";
import { Button } from "@/components/ui/button";

export default function AdminLayout({ children }: { children: React.ReactNode }) {
  const { logout } = useAuth();
  const [location, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-muted/20">
      <header className="bg-primary text-primary-foreground p-4 shadow-md flex justify-between items-center">
        <div className="flex items-center gap-6">
          <h1 className="text-xl font-bold cursor-pointer" onClick={() => setLocation("/admin")}>SRM Admin Console</h1>
          <nav className="hidden md:flex gap-4">
            <Link 
              href="/admin" 
              className={`font-medium hover:text-white ${location === "/admin" ? "text-accent" : "text-primary-foreground/80"}`}
            >
              Overview
            </Link>
            <Link 
              href="/admin/checkin" 
              className={`font-medium hover:text-white ${location === "/admin/checkin" ? "text-accent" : "text-primary-foreground/80"}`}
            >
              Check-in
            </Link>
            <Link 
              href="/admin/announcements" 
              className={`font-medium hover:text-white ${location === "/admin/announcements" ? "text-accent" : "text-primary-foreground/80"}`}
            >
              Announcements
            </Link>
          </nav>
        </div>
        <Button variant="secondary" size="sm" onClick={() => { logout(); setLocation("/login"); }}>Logout</Button>
      </header>
      <main className="max-w-7xl mx-auto p-6 space-y-8">
        {children}
      </main>
    </div>
  );
}
