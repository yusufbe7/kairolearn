import type { Metadata, Viewport } from "next";
import { GeistSans } from "geist/font/sans";
import { GeistMono } from "geist/font/mono";
import { TooltipProvider } from "@/components/ui/tooltip";
import { LearningProvider } from "@/lib/learning-store";
import "./globals.css";

export const metadata: Metadata = {
  title: {
    default: "Kairo Learn — Build your skills. Build real software.",
    template: "%s · Kairo Learn",
  },
  description:
    "From first principles to production. Shaxsiy developer o'quv tizimi.",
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
