import type { Metadata } from "next";
import { IBM_Plex_Sans_Arabic } from "next/font/google";
import "./globals.css";

const ibmPlexArabic = IBM_Plex_Sans_Arabic({
  variable: "--font-ibm-arabic",
  subsets: ["arabic", "latin"],
  weight: ["300", "400", "500", "600", "700"],
});

export const metadata: Metadata = {
  title: "المناسك الذكي - رفيقك الروحي",
  description:
    "تطبيق إسلامي شامل مصمم لدعم مسيرتك الروحية بدقة وأناقة. الحج والعمرة والصلوات اليومية.",
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="ar" dir="rtl">
      <body className={`${ibmPlexArabic.variable} antialiased`}>
        {children}
      </body>
    </html>
  );
}
