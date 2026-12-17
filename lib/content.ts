import "server-only";
import { readFile } from "node:fs/promises";
import path from "node:path";
import type { ContentKey, SiteContent } from "@/lib/types";

const keys: ContentKey[] = ["hero", "projects", "services", "about", "contact", "appearance", "footer", "general", "sections"];
const dataDir = path.join(process.cwd(), "data");
const useLocal = process.env.NODE_ENV !== "production" && (process.env.USE_LOCAL_CONTENT === "true" || !process.env.GITHUB_TOKEN);

function githubConfig() {
  const { GITHUB_TOKEN, GITHUB_OWNER, GITHUB_REPO, GITHUB_BRANCH = "main" } = process.env;
  if (!GITHUB_TOKEN || !GITHUB_OWNER || !GITHUB_REPO) return null;
  return { token: GITHUB_TOKEN, owner: GITHUB_OWNER, repo: GITHUB_REPO, branch: GITHUB_BRANCH };
}

function apiUrl(key: ContentKey) {
  const cfg = githubConfig();
  if (!cfg) throw new Error("GitHub storage is not configured.");
  return `https://api.github.com/repos/${cfg.owner}/${cfg.repo}/contents/data/${key}.json`;
}

async function readLocal<T>(key: ContentKey): Promise<T> {
  const raw = await readFile(path.join(dataDir, `${key}.json`), "utf8");
  return JSON.parse(raw) as T;
}

export async function readContentKey<K extends ContentKey>(key: K): Promise<SiteContent[K]> {
  const cfg = githubConfig();
  if (!useLocal && cfg) {
    try {
      const response = await fetch(`${apiUrl(key)}?ref=${encodeURIComponent(cfg.branch)}`, {
        headers: { Authorization: `Bearer ${cfg.token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28" },
        cache: "no-store",
      });
      if (!response.ok) throw new Error(`GitHub read failed for ${key}: ${response.status}`);
      const file = await response.json() as { content: string; encoding: string };
      const decoded = Buffer.from(file.content.replace(/\n/g, ""), file.encoding === "base64" ? "base64" : "utf8").toString("utf8");
      return JSON.parse(decoded) as SiteContent[K];
    } catch (error) {
      console.error(`Falling back to bundled ${key}.json:`, error);
      return readLocal<SiteContent[K]>(key);
    }
  }
  return readLocal<SiteContent[K]>(key);
}

export async function readAllContent(): Promise<SiteContent> {
  const entries = await Promise.all(keys.map(async (key) => [key, await readContentKey(key)] as const));
  return Object.fromEntries(entries) as SiteContent;
}

export async function writeContentKey<K extends ContentKey>(key: K, value: SiteContent[K]): Promise<void> {
  const cfg = githubConfig();
  if (useLocal) {
    const { writeFile } = await import("node:fs/promises");
    await writeFile(path.join(dataDir, `${key}.json`), `${JSON.stringify(value, null, 2)}\n`, "utf8");
    return;
  }
  if (!cfg) throw new Error("Configure GITHUB_TOKEN, GITHUB_OWNER and GITHUB_REPO before saving content.");

  const url = apiUrl(key);
  const headers = { Authorization: `Bearer ${cfg.token}`, Accept: "application/vnd.github+json", "X-GitHub-Api-Version": "2022-11-28", "Content-Type": "application/json" };
  const current = await fetch(`${url}?ref=${encodeURIComponent(cfg.branch)}`, { headers, cache: "no-store" });
  if (!current.ok) throw new Error(`Could not read current ${key}.json from GitHub (${current.status}).`);
  const currentFile = await current.json() as { sha: string };
  const content = Buffer.from(`${JSON.stringify(value, null, 2)}\n`, "utf8").toString("base64");
  const update = await fetch(url, {
    method: "PUT", headers,
    body: JSON.stringify({ message: `Update ${key}.json from Vynfes admin`, content, sha: currentFile.sha, branch: cfg.branch }),
  });
  if (!update.ok) {
    const detail = await update.text();
    throw new Error(`GitHub rejected the ${key}.json update (${update.status}): ${detail.slice(0, 240)}`);
  }
}

export const contentKeys = keys;
