import type { Metadata } from "next";
import "./globals.css";

export const metadata: Metadata = {
  title: "Saeed AI Studio",
  description: "Your imagination. Our intelligence. An AI-powered creative production workspace.",
};

export default function RootLayout({ children }: Readonly<{ children: React.ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
