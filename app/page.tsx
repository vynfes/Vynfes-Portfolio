import { readAllContent, readContentKey } from "@/lib/content";
import type { Metadata } from "next";
import Portfolio from "@/components/Portfolio";

export const dynamic = "force-dynamic";

export async function generateMetadata(): Promise<Metadata> {
  try {
    const general = await readContentKey("general");
    return { title: general.siteTitle, description: general.siteDescription, openGraph: { title: general.siteTitle, description: general.siteDescription, type: "website" } };
  } catch {
    return { title: "Vynfes — Video Editor", description: "Video editing, storytelling and motion graphics by Vynfes." };
  }
}

export default async function HomePage() {
  const content = await readAllContent();
  return <Portfolio content={content} />;
}
