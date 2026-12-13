import "./globals.css";
import type { Metadata } from "next";
import { getSession } from "@/lib/auth";
import Nav from "@/components/Nav";

export const metadata: Metadata = { title: "AgroDirect Enterprise", description: "Agricultural procurement platform" };

export default async function RootLayout({ children }: { children: React.ReactNode }) {
  const s = await getSession();
  return (
    <html lang="en">
      <body>
        {s ? (
          <div className="flex min-h-screen">
            <Nav name={s.name} role={s.role} />
            <main className="min-w-0 flex-1 p-6">{children}</main>
          </div>
        ) : children}
      </body>
    </html>
  );
}
