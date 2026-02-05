import "../globals.css";
import type { ReactNode } from "react";

export const metadata = {
  title: "Pantry SaaS",
  description: "Build and maintain a smart pantry linked to your real recipes.",
};

export default function RootLayout({ children }: { children: ReactNode }) {
  return (
    <html lang="en" className="h-full">
      <body className="min-h-screen bg-slate-950 text-slate-100">
        {children}
      </body>
    </html>
  );
}
