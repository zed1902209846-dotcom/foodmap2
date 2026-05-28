import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "FoodMap Petaling Jaya",
  description: "Desktop-first food discovery map for Petaling Jaya.",
};

export default function RootLayout({ children }: { children: React.ReactNode }) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
