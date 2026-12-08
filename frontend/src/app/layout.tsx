import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Project Flow — Jabalpur Smart Mobility & Road Safety",
  description:
    "Prototype command centre for simulated adaptive traffic signals, citizen hazard reporting, and school commute safety in Jabalpur.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">{children}</body>
    </html>
  );
}
