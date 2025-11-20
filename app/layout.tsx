import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Chore Chart - Weekly Rotation",
  description: "Manage weekly chores for roommates",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}

