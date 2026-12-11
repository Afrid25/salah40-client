import { Inter, Noto_Sans_Bengali } from "next/font/google";
import { THEME_SCRIPT } from "@/lib/theme-script";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const bengali = Noto_Sans_Bengali({ variable: "--font-bengali", subsets: ["bengali"] });

export const metadata = {
  title: "সালাহ৪০ · Salah40",
  description: "রিজাজুল ফজর ক্যাম্পেইন · Rizazul Fazar Campaign",
  robots: { index: false, follow: false },
};

// "cover" makes the safe-area insets real, so the bottom bar can clear the home indicator.
export const viewport = { themeColor: "#0b1b3a", viewportFit: "cover" };

export default function RootLayout({ children }) {
  return (
    <html lang="bn" data-scroll-behavior="smooth" suppressHydrationWarning className={`${inter.variable} ${bengali.variable} h-full antialiased`}>
      <head><script dangerouslySetInnerHTML={{ __html: THEME_SCRIPT }} /></head>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
