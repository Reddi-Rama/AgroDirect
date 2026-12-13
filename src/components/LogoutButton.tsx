"use client";
import { LogOut } from "lucide-react";
export default function LogoutButton() {
  return (
    <button className="flex items-center gap-1 opacity-80 hover:opacity-100" onClick={async () => { await fetch("/api/auth/logout", { method: "POST" }); location.href = "/login"; }}>
      <LogOut className="h-3 w-3" /> Sign out
    </button>
  );
}
