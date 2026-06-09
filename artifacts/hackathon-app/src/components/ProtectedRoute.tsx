import { useEffect } from "react";
import { useLocation } from "wouter";
import { useAuth } from "@/lib/auth";

export function ProtectedRoute({ children, requireAdmin = false }: { children: React.ReactNode, requireAdmin?: boolean }) {
  const { user, token, isLoading } = useAuth();
  const [, setLocation] = useLocation();

  useEffect(() => {
    if (!isLoading) {
      if (!token) {
        setLocation("/login");
      } else if (requireAdmin && user && user.role !== "admin") {
        setLocation("/dashboard");
      }
    }
  }, [isLoading, token, user, requireAdmin, setLocation]);

  if (isLoading || !token) {
    return <div className="min-h-screen flex items-center justify-center">Loading...</div>;
  }

  if (requireAdmin && user?.role !== "admin") {
    return null; // Will redirect
  }

  return <>{children}</>;
}
