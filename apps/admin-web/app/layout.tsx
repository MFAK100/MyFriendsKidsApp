import type { ReactNode } from "react";
import type { Metadata } from "next";
import { Manrope, Plus_Jakarta_Sans } from "next/font/google";
import "./globals.css";

const manrope = Manrope({
  subsets: ["latin"],
  variable: "--font-manrope"
});

const plusJakarta = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta"
});

export const metadata: Metadata = {
  title: "MyFriendsKids Yonetim Paneli",
  description: "MyFriendsKids kres ve gunduz bakimevi yonetimi icin MVP paneli"
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return (
    <html lang="tr">
      <body className={`${manrope.variable} ${plusJakarta.variable} font-sans antialiased`}>{children}</body>
    </html>
  );
}
