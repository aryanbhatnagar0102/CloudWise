import "./globals.css";
import { Inter, JetBrains_Mono } from "next/font/google";
import { APP_INFO } from "@/config/cloudConfig";
import Navbar from "@/components/Navbar";
import { ThemeProvider } from "@/components/ThemeProvider";

const inter = Inter({
  subsets: ["latin"],
  weight: ["400", "500", "600", "700"],
  variable: "--font-inter",
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  weight: ["400", "500", "600"],
  variable: "--font-jetbrains",
});

export const metadata = {
  title: `${APP_INFO.name} — ${APP_INFO.subtitle}`,
  description:
    "ABES Engineering College Cloud Hackathon 2026 (Problem 2) — Cloud service-model, deployment-model, and cost advisor.",
};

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
    <html
      lang="en"
      className={`${inter.variable} ${jetbrainsMono.variable}`}
      suppressHydrationWarning
    >
      <head>
        <script dangerouslySetInnerHTML={{ __html: themeInitScript }} />
      </head>
      <body className="flex min-h-screen flex-col font-sans">
        <ThemeProvider>
          <Navbar />
          <div className="flex-1">{children}</div>
          <footer className="mt-16 border-t border-zinc-200 dark:border-zinc-800/80">
            <div className="mx-auto flex max-w-6xl flex-wrap items-center justify-between gap-2 px-4 py-5 text-xs text-zinc-500 dark:text-zinc-500 sm:px-6">
              <span>
                {APP_INFO.name} · Built by {APP_INFO.author} ({APP_INFO.rollNo})
              </span>
              <span>
                ABES Engineering College Cloud Hackathon 2026 · Problem{" "}
                {APP_INFO.problem}
              </span>
            </div>
          </footer>
        </ThemeProvider>
      </body>
    </html>
  );
}
