import "./globals.css";
import { APP_INFO } from "@/config/cloudConfig";
import Navbar from "@/components/Navbar";

export const metadata = {
  title: `${APP_INFO.name} — ${APP_INFO.subtitle}`,
  description:
    "ABES Engineering College Cloud Hackathon 2026 (Problem 2) — Cloud service-model, deployment-model, and cost advisor.",
};

export default function RootLayout({ children }) {
  return (
    <html lang="en">
      <body className="min-h-screen antialiased">
        <Navbar />
        {children}
      </body>
    </html>
  );
}
