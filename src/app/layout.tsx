import type { Metadata } from "next";
import { Plus_Jakarta_Sans, Geist } from "next/font/google";
import "./globals.css";
import { SileoProvider } from "@/components/providers/sileo-provider";
import { cn } from "@/lib/utils";

const geist = Geist({ subsets: ["latin"], variable: "--font-sans" });

const plusJakartaSans = Plus_Jakarta_Sans({
  variable: "--font-plus-jakarta-sans",
  display: "swap",
  subsets: ["latin"],
});

export const metadata: Metadata = {
  title: "Cortex Community",
  description: "Student Q&A and knowledge sharing platform",
  icons: {
    icon: "/Logo_Notext.svg",
    shortcut: "/Logo_Notext.svg",
    apple: "/Logo_Notext.svg",
  },
};

export default function RootLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <html
      lang="en"
      data-scroll-behavior="smooth"
      className={cn("h-full", "font-sans", geist.variable)}
      suppressHydrationWarning
    >
      <body
        className={`${plusJakartaSans.variable} min-h-screen bg-white antialiased`}
        suppressHydrationWarning
      >
        <SileoProvider />
        {children}
      </body>
    </html>
  );
}
