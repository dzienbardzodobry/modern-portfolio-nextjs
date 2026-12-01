import type { Metadata, Viewport } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Portfolio — nowoczesne strony internetowe",
  description:
    "Jakub Szewczyk projektuje nowoczesne strony WWW, aplikacje webowe i Android dla firm, cateringu, gastronomii i usług lokalnych.",
  keywords: [
    "strony internetowe",
    "strona dla firmy",
    "strona dla cateringu",
    "React",
    "Next.js",
    "aplikacje webowe",
    "aplikacje Android",
  ],
  authors: [{ name: "Jakub Szewczyk" }],
  creator: "Jakub Szewczyk",
  openGraph: {
    title: "Jakub Szewczyk — strony, które robią wrażenie",
    description: "Indywidualnie projektowane strony WWW i aplikacje dla biznesu.",
    type: "website",
    locale: "pl_PL",
  },
  other: { "codex-preview": "development" },
  icons: {
    icon: "data:image/svg+xml,<svg xmlns=%22http://www.w3.org/2000/svg%22 viewBox=%220 0 100 100%22><rect width=%22100%22 height=%22100%22 rx=%2224%22 fill=%22%23090a0b%22/><text x=%2250%22 y=%2266%22 text-anchor=%22middle%22 font-family=%22Arial%22 font-size=%2250%22 font-weight=%22900%22 fill=%22%23c7ff4a%22>J.</text></svg>",
  },
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#090a0b",
  colorScheme: "dark",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return (
    <html lang="pl">
      <body>{children}</body>
    </html>
  );
}
