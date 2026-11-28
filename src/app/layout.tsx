import type { Metadata, Viewport } from "next";
import { IBM_Plex_Sans_Thai } from "next/font/google";
import "./globals.css";

const ibmPlexThai = IBM_Plex_Sans_Thai({
  variable: "--font-sans-thai",
  subsets: ["thai", "latin"],
  weight: ["300", "400", "500", "600", "700"],
  display: "swap",
});

export const metadata: Metadata = {
  title: "ซักใกล้บ้าน — รวมร้านซักอบรีด & ซักแห้งใกล้คุณ",
  description:
    "เลือกร้านซักอบรีดใกล้บ้าน ดูรูปร้านจริง เปรียบเทียบราคา นัดรับ-ส่งถึงหน้าบ้าน รองรับทั้งมือถือและเว็บไซต์",
};

export const viewport: Viewport = {
  width: "device-width",
  initialScale: 1,
  themeColor: "#1677FF",
};

export default function RootLayout({ children }: LayoutProps<"/">) {
  return (
    <html lang="th" className={`${ibmPlexThai.variable} h-full antialiased`}>
      <body className="min-h-full bg-[#F4F7FB] text-[#111827] selection:bg-[#1677FF]/15 selection:text-[#0958D9]">
        {children}
      </body>
    </html>
  );
}
