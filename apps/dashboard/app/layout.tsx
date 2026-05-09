import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Aether Kairo | Operational Intelligence",
  description: "Premium operational intelligence dashboard prototype for coordinated AI units."
};

export default function RootLayout({
  children
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className="dark">
      <body>{children}</body>
    </html>
  );
}
