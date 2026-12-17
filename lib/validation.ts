import type { ContentKey, SiteContent } from "@/lib/types";

export function isContentKey(value: string): value is ContentKey {
  return ["hero", "projects", "services", "about", "contact", "appearance", "footer", "general", "sections"].includes(value);
}

export function validateContent(key: ContentKey, value: unknown): string | null {
  if (!value || typeof value !== "object" || Array.isArray(value)) return "Content must be a JSON object.";
  const data = value as Record<string, unknown>;
  if (key === "projects") {
    if (!Array.isArray(data.projects)) return "Projects must be an array.";
    const projects = data.projects as Record<string, unknown>[];
    const featured = projects.filter((p) => p.featured === true);
    if (featured.length > 1) return "Only one project can be featured.";
    for (const project of projects) {
      if (typeof project.id !== "string" || !project.id.trim()) return "Every project needs an ID.";
      if (typeof project.title !== "string" || !project.title.trim()) return "Every project needs a title.";
      if (
  project.videoUrl &&
  !isYouTubeUrl(String(project.videoUrl)) &&
  !isVimeoUrl(String(project.videoUrl))
) {
  return `Invalid video URL in ${project.title}.`;
}

if (
  project.aspectRatio &&
  !["9 / 16", "16 / 9"].includes(String(project.aspectRatio))
) {
  return `Invalid aspect ratio in ${project.title}.`;
}

      if (project.coverImageUrl && !isHttpUrl(String(project.coverImageUrl))) return `Invalid cover image URL in ${project.title}.`;
    }
  }
  if (key === "about" && data.profileImageUrl && !isHttpUrl(String(data.profileImageUrl))) return "Profile image must be a valid HTTP or HTTPS URL.";
  if (key === "appearance") {
    for (const field of ["accent", "background", "text", "muted"]) {
      if (typeof data[field] !== "string" || !/^#[0-9a-fA-F]{6}$/.test(data[field] as string)) return `${field} must be a six-digit hex color.`;
    }
  }
  if (key === "general" && typeof data.carouselAspectRatio === "string" && !/^\s*\d+(?:\.\d+)?\s*\/\s*\d+(?:\.\d+)?\s*$/.test(data.carouselAspectRatio)) return "Carousel aspect ratio must look like 16 / 9.";
  if (key === "contact") {
    if (typeof data.email !== "string" || !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return "Enter a valid email address.";
    if (typeof data.whatsapp !== "string" || !/^\+?[0-9]{8,15}$/.test(data.whatsapp.replace(/[\s()-]/g, ""))) return "Enter a valid WhatsApp number with country code.";
  }
  return null;
}

function isHttpUrl(value: string) {
  try { const url = new URL(value); return url.protocol === "https:" || url.protocol === "http:"; } catch { return false; }
}

export function isYouTubeUrl(value: string) {
  try {
    const url = new URL(value);
    return ["youtube.com", "www.youtube.com", "m.youtube.com", "youtu.be", "youtube-nocookie.com", "www.youtube-nocookie.com"].includes(url.hostname);
  } catch { return false; }
}

export function isVimeoUrl(value: string) {
  try {
    const url = new URL(value);

    return (
      url.hostname === "vimeo.com" ||
      url.hostname === "www.vimeo.com" ||
      url.hostname === "player.vimeo.com"
    );
  } catch {
    return false;
  }
}


export function normalizeYouTubeEmbed(value: string) {
  const url = new URL(value);
  let id = "";
  if (url.hostname === "youtu.be") id = url.pathname.slice(1);
  else if (url.pathname.startsWith("/embed/")) id = url.pathname.split("/")[2] || "";
  else if (url.pathname === "/watch") id = url.searchParams.get("v") || "";
  else if (url.pathname.startsWith("/shorts/")) id = url.pathname.split("/")[2] || "";
  if (!/^[a-zA-Z0-9_-]{11}$/.test(id)) return null;
  return `https://www.youtube-nocookie.com/embed/${id}`;
}
export function normalizeVimeoEmbed(value: string) {
  try {
    const url = new URL(value);

    if (!isVimeoUrl(value)) return null;

    const match = url.pathname.match(/\/(?:video\/)?(\d+)/);

    if (!match) return null;

    return `https://player.vimeo.com/video/${match[1]}`;
  } catch {
    return null;
  }
}

export type ValidatedContent = SiteContent;
