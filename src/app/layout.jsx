import { Inter, Noto_Sans_Bengali } from "next/font/google";
import "./globals.css";

const inter = Inter({ variable: "--font-inter", subsets: ["latin"] });
const bengali = Noto_Sans_Bengali({ variable: "--font-bengali", subsets: ["bengali"] });

export const metadata = {
  title: "সালাহ৪০ · Salah40",
  description: "রিজাযুল ফজর ক্যাম্পেইন · Rizazul Fazar Campaign",
  robots: { index: false, follow: false },
};

export const viewport = { themeColor: "#0f766e" };

export default function RootLayout({ children }) {
  return (
    <html lang="bn" className={`${inter.variable} ${bengali.variable} h-full antialiased`}>
      <body className="min-h-full">{children}</body>
    </html>
  );
}
