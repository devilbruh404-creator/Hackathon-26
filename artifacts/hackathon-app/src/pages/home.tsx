import { useState } from "react";
import { Link, useLocation } from "wouter";
import { Button } from "@/components/ui/button";

export default function Home() {
  const [, setLocation] = useLocation();

  return (
    <div className="min-h-screen bg-background text-foreground">
      <header className="px-6 py-4 border-b flex items-center justify-between">
        <div className="font-bold text-xl text-primary">SRM Hackathon '25</div>
        <nav className="space-x-4">
          <Link href="/login" className="text-muted-foreground hover:text-foreground">Login</Link>
          <Button onClick={() => setLocation('/register')} variant="default">Register Now</Button>
        </nav>
      </header>
      <main className="max-w-4xl mx-auto py-20 px-6 text-center">
        <h1 className="text-5xl font-extrabold text-primary mb-6">Innovate at SRM KTR</h1>
        <p className="text-xl text-muted-foreground mb-10">
          Join the most prestigious hackathon at SRM Kattankulathur. 
          Compete for ₹1,00,000+ in prizes.
        </p>
        <div className="flex justify-center gap-4">
          <Button size="lg" onClick={() => setLocation('/register')}>Register your Team</Button>
          <Button size="lg" variant="outline" onClick={() => setLocation('/login')}>Go to Dashboard</Button>
        </div>
      </main>
    </div>
  );
}
