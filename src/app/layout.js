import "./globals.css";
import { APP_INFO } from "@/config/cloudConfig";
import Navbar from "@/components/Navbar";
import { ThemeProvider } from "@/components/ThemeProvider";

export const metadata = {
  title: `${APP_INFO.name} — ${APP_INFO.subtitle}`,
  description:
    "ABES Engineering College Cloud Hackathon 2026 (Problem 2) — Cloud service-model, deployment-model, and cost advisor.",
};

// Runs before hydration so dark mode never flashes white on page load
const themeInitScript = `
(function () {
  try {
    var stored = localStorage.getItem('cloudwise-theme');
    var prefersDark = window.matchMedia('(prefers-color-scheme: dark)').matches;
    if (stored === 'dark' || (!stored && prefersDark)) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
  } catch (e) {}
})();
`;

export default function RootLayout({ children }) {
  return (
    <html lang="en" suppressHydrationWarning>
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="min-h-screen antialiased">
        <ThemeProvider>
          <Navbar />
          {children}
        </ThemeProvider>
      </body>
    </html>
  );
}
