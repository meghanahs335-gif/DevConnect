import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "DevConnect — Find Teammates, Share Ideas & Build Together",
  description:
    "The premier developer collaboration platform for college students and aspiring engineers to discover projects, assemble hackathon teams, and ship production software.",
  keywords: [
    "developer collaboration",
    "hackathon teammate finder",
    "student projects",
    "college developers",
    "open source",
    "portfolio projects",
  ],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark scroll-smooth overflow-x-hidden">
      <body className="min-h-screen bg-navy-950 text-slate-100 antialiased overflow-x-hidden w-full max-w-full">
        {children}
      </body>
    </html>
  );
}
