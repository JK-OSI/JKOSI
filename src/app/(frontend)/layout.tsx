import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Inter, JetBrains_Mono } from "next/font/google";
import "../globals.css";

const plusJakartaSans = Plus_Jakarta_Sans({
  subsets: ["latin"],
  variable: "--font-plus-jakarta-sans",
  weight: ["500", "600", "700", "800"],
});

const jetbrainsMono = JetBrains_Mono({
  subsets: ["latin"],
  variable: "--font-jetbrains-mono",
  weight: ["400", "500"],
});

const inter = Inter({
  subsets: ["latin"],
  variable: "--font-inter",
  weight: ["400", "500", "600"],
});

export const metadata: Metadata = {
  title: "JKOSI | Jammu & Kashmir Open Source Initiative",
  description: "Accelerating regional digital transformation by fostering a collaborative ecosystem for Kashmiri developers, students, and innovators.",
  icons: [{ rel: "icon", url: "/logo.webp" }, { rel: "apple-touch-icon", url: "/logo.webp" }],
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html lang="en" className={`${plusJakartaSans.variable} ${inter.variable} ${jetbrainsMono.variable} motion-safe:scroll-smooth`} data-scroll-behavior="smooth">
      <body className="bg-bg text-fg font-sans antialiased selection:bg-accent selection:text-[#140a05] min-h-screen flex flex-col">
        {children}
      </body>
    </html>
  );
}
