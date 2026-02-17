import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Daily 3",
  description: "Focus on just 3 things",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <html lang="en">
      <body>{children}</body>
    </html>
  );
}
