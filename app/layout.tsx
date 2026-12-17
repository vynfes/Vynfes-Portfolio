import type { Metadata } from "next";
import type { ReactNode } from "react";
import "./globals.css";

export const metadata: Metadata = {
  title: "Vynfes — Video Editor",
  description: "Video editing, storytelling and motion graphics by Vynfes.",
  openGraph: { title: "Vynfes — Video Editor", description: "Videos that tell stories, not just show effects.", type: "website" },
};

export default function RootLayout({ children }: Readonly<{ children: ReactNode }>) {
  return <html lang="en"><body>{children}</body></html>;
}
