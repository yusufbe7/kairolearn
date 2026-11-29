import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LearningProvider } from "@/lib/learning-store";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Repoly — Backend Developer bo'lish yo'li",
    template: "%s · Repoly",
  },
  description:
    "Node.js, NestJS, PostgreSQL, Redis, Kafka, Docker va Vue/Nuxt: vakansiya talablari bo'yicha 74 ta amaliy dars.",
};

export const viewport: Viewport = {
  themeColor: "#060709",
  colorScheme: "dark",
};

export default function RootLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    // suppressHydrationWarning — brauzer kengaytmalari <html> va <body> ga
    // atribut qo'shishi mumkin; bu ogohlantirish shu bitta holatni jimlatadi.
    <html
      lang="uz"
      className={`dark ${GeistSans.variable} ${GeistMono.variable}`}
      suppressHydrationWarning
    >
      <body className="font-sans" suppressHydrationWarning>
        <div className="ambient" aria-hidden />
        <LearningProvider>
          <TooltipProvider delayDuration={200}>{children}</TooltipProvider>
        </LearningProvider>
      </body>
    </html>
  );
}
