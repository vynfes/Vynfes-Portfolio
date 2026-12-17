
"use client";

import { useEffect, useState } from "react";
import { ArrowDown, ArrowUp, Check, ChevronRight, CircleHelp, ExternalLink, FileText, LayoutDashboard, LogOut, Palette, Plus, Save, Settings, BriefcaseBusiness, Clapperboard, UserRound, Mail, Trash2, X } from "lucide-react";
import type { ContentKey, Project, Service, SiteContent } from "@/lib/types";

type Section = { key: ContentKey | "dashboard"; label: string; icon: typeof LayoutDashboard };
const sections: Section[] = [
  { key: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { key: "hero", label: "Hero", icon: FileText },
  { key: "projects", label: "Projects", icon: Clapperboard },
  { key: "services", label: "Services", icon: BriefcaseBusiness },
  { key: "about", label: "About", icon: UserRound },
  { key: "contact", label: "Contact", icon: Mail },
  { key: "appearance", label: "Appearance", icon: Palette },
  { key: "footer", label: "Footer", icon: ExternalLink },
  { key: "general", label: "General settings", icon: Settings },
  { key: "sections", label: "Section labels", icon: FileText },
];

const defaultContent: SiteContent = {
  hero: { brand: "Vynfes", role: "Video Editor", title: "Videos that tell stories, not just show effects.", description: "", showMyWorks: true, showWorkWithMe: true, myWorksLabel: "My Works", workWithMeLabel: "Work with Me" },
  projects: { projects: [] }, services: { services: [] }, about: { title: "", description: "", profileImageUrl: "" },
  contact: { whatsapp: "+989921149453", email: "Vynfes@gmail.com", telegram: "@vynfes", sectionTitle: "", sectionDescription: "", modalTitle: "Let's work together.", modalDescription: "Choose your preferred way to contact me.", headerCtaLabel: "Let's talk", contactButtonLabel: "Get in touch", aboutCtaLabel: "Let's work together" },
  appearance: { accent: "#FCA311", background: "#FAFAF8", text: "#171717", muted: "#77736D" },
  footer: { note: "", showEmail: true, showTelegram: true, showWhatsApp: true },
  general: { siteTitle: "Vynfes — Video Editor", siteDescription: "", defaultAutoplay: true, carouselAspectRatio: "16 / 9" },
  sections: { heroEyebrow: "INDEPENDENT VIDEO EDITOR", workEyebrow: "A FEW SELECTED PROJECTS", workTitle: "Selected Work", workDescription: "A selection of projects where editing, motion and storytelling come together.", servicesEyebrow: "HOW I CAN HELP", servicesTitle: "What I Do", servicesDescription: "Editing services designed to make your content clearer, more engaging and worth watching.", aboutEyebrow: "A LITTLE INTRODUCTION", contactEyebrow: "HAVE A PROJECT IN MIND?", navWork: "Work", navServices: "Services", navAbout: "About", navContact: "Contact" },
};

function Field({ label, value, onChange, multiline = false, type = "text", hint }: { label: string; value: unknown; onChange: (value: string | boolean) => void; multiline?: boolean; type?: string; hint?: string }) {
  const stringValue = String(value ?? "");
  return <label className="admin-field"><span>{label}</span>{typeof value === "boolean" ? <span className="toggle-row"><input type="checkbox" checked={value} onChange={(e) => onChange(e.target.checked)} /><span>{value ? "Enabled" : "Disabled"}</span></span> : type === "color" ? <span className="color-field"><input type="color" value={stringValue || "#000000"} onChange={(e) => onChange(e.target.value)} /><code>{stringValue}</code></span> : multiline ? <textarea value={stringValue} onChange={(e) => onChange(e.target.value)} rows={4} /> : <input type={type} value={stringValue} onChange={(e) => onChange(e.target.value)} />}{hint && <small>{hint}</small>}</label>;
}

function SectionEditor({ section, value, onSave, saving }: { section: ContentKey; value: SiteContent[ContentKey]; onSave: (value: SiteContent[ContentKey]) => void; saving: boolean }) {
  const [draft, setDraft] = useState<SiteContent[ContentKey]>(value);
  useEffect(() => setDraft(value), [value, section]);
  const update = (field: string, next: string | boolean) => setDraft((old) => ({ ...(old as object), [field]: next }) as SiteContent[ContentKey]);
  const data = draft as unknown as Record<string, unknown>;
  const fieldNames: Record<ContentKey, string[]> = {
    hero: ["brand", "role", "title", "description", "showMyWorks", "showWorkWithMe", "myWorksLabel", "workWithMeLabel"],
    projects: [], services: [],
    about: ["title", "description", "profileImageUrl"],
    contact: ["whatsapp", "email", "telegram", "sectionTitle", "sectionDescription", "modalTitle", "modalDescription", "headerCtaLabel", "contactButtonLabel", "aboutCtaLabel"],
    appearance: ["accent", "background", "text", "muted"],
    footer: ["note", "showEmail", "showTelegram", "showWhatsApp"],
    general: ["siteTitle", "siteDescription", "defaultAutoplay", "carouselAspectRatio"],
    sections: ["heroEyebrow", "workEyebrow", "workTitle", "workDescription", "servicesEyebrow", "servicesTitle", "servicesDescription", "aboutEyebrow", "contactEyebrow", "navWork", "navServices", "navAbout", "navContact"],
  };
  const labels: Record<string, string> = { brand: "Brand name", role: "Professional title", title: "Section title", description: "Description", showMyWorks: "Show My Works button", showWorkWithMe: "Show Work with Me button", myWorksLabel: "My Works button label", workWithMeLabel: "Work with Me button label", profileImageUrl: "Profile image direct URL", whatsapp: "WhatsApp number (international format)", email: "Email address", telegram: "Telegram username", sectionTitle: "Contact heading", sectionDescription: "Contact description", modalTitle: "Contact modal title", modalDescription: "Contact modal description", headerCtaLabel: "Header contact button", contactButtonLabel: "Contact section button", aboutCtaLabel: "About section link", accent: "Accent color", background: "Background color", text: "Main text color", muted: "Secondary text color", note: "Footer note", showEmail: "Show email link", showTelegram: "Show Telegram link", showWhatsApp: "Show WhatsApp link", siteTitle: "Website title", siteDescription: "SEO description", defaultAutoplay: "Allow autoplay by default", carouselAspectRatio: "Carousel aspect ratio", heroEyebrow: "Hero eyebrow", workEyebrow: "Work eyebrow", workTitle: "Work section title", workDescription: "Work section description", servicesEyebrow: "Services eyebrow", servicesTitle: "Services section title", servicesDescription: "Services section description", aboutEyebrow: "About eyebrow", contactEyebrow: "Contact eyebrow", navWork: "Navigation: Work", navServices: "Navigation: Services", navAbout: "Navigation: About", navContact: "Navigation: Contact" };
  const multiline = ["description", "note", "sectionDescription", "siteDescription", "workDescription", "servicesDescription"];
  return <div className="admin-editor-card"><div className="admin-form-grid">{fieldNames[section].map((field) => <Field key={field} label={labels[field] || field} value={data[field]} onChange={(next) => update(field, next)} multiline={multiline.includes(field)} type={section === "appearance" ? "color" : "text"} hint={field === "profileImageUrl" ? "Paste a direct image URL, for example an i.postimg.cc link." : field === "carouselAspectRatio" ? "Use a CSS aspect ratio, for example 16 / 9." : undefined} />)}</div>{section === "about" && typeof data.profileImageUrl === "string" && data.profileImageUrl && <div className="image-url-preview"><img src={data.profileImageUrl} alt="Profile preview" onError={(e) => { e.currentTarget.style.display = "none"; }} /><span>Image preview</span></div>}{section === "appearance" && <div className="theme-preview" style={{ background: String(data.background), color: String(data.text), borderColor: String(data.accent) }}><span style={{ color: String(data.accent) }}>VYNFES®</span><strong>Preview your new palette.</strong><small>Accent · Background · Typography</small></div>}<div className="editor-actions"><button className="button button-dark" onClick={() => onSave(draft)} disabled={saving}><Save size={16} />{saving ? "Saving…" : "Save changes"}</button></div></div>;
}

function ProjectsEditor({ value, onSave, saving }: { value: { projects: Project[] }; onSave: (value: { projects: Project[] }) => void; saving: boolean }) {
  const normalizeProjects = (projects: Project[]) => projects.map((project) => {
    const oldProject = project as Project & { youtubeUrl?: string };
    return {
      ...project,
      videoUrl: project.videoUrl || oldProject.youtubeUrl || "",
      aspectRatio: project.aspectRatio || "9 / 16"
    };
  });

  const [items, setItems] = useState<Project[]>(() => normalizeProjects(value.projects));
  const [expanded, setExpanded] = useState<string | null>(null);
  useEffect(() => setItems(normalizeProjects(value.projects)), [value]);
  const patch = (id: string, field: keyof Project, next: unknown) => setItems((old) => old.map((item) => item.id === id ? { ...item, [field]: next } as Project : item));
  const add = () => { const id = `project-${Date.now()}`; setItems((old) => [...old, { id, title: "New project", description: "", videoUrl: "", aspectRatio: "9 / 16", coverImageUrl: "", category: "Video Editing", software: [], editingDetails: "", featured: old.length === 0, autoplay: true, visible: true, order: old.length + 1 }]); setExpanded(id); };
  const move = (index: number, direction: -1 | 1) => setItems((old) => { const next = [...old]; const target = index + direction; if (target < 0 || target >= next.length) return old; [next[index], next[target]] = [next[target], next[index]]; return next.map((p, i) => ({ ...p, order: i + 1 })); });
  const setFeatured = (id: string) => setItems((old) => old.map((p) => ({ ...p, featured: p.id === id })));
  const updateField = (project: Project, field: keyof Project, value: string | boolean | number | string[]) => patch(project.id, field, value);

  return <div className="admin-list-editor"><div className="list-toolbar"><p>Manage your video projects, featured selection and carousel order.</p><button className="button button-accent" onClick={add}><Plus size={16} /> Add project</button></div>{items.length === 0 ? <div className="admin-empty">No projects yet. Add your first portfolio project.</div> : items.map((project, index) => <article className="admin-item-card" key={project.id}><div className="admin-item-heading"><div className="admin-item-thumb">{project.coverImageUrl ? <img src={project.coverImageUrl} alt="" /> : <Clapperboard size={19} />}</div><div className="admin-item-title"><strong>{project.title || "Untitled project"}</strong><span>{project.category} · {project.visible ? "Visible" : "Hidden"}{project.featured ? " · Featured" : ""}</span></div><div className="order-controls"><button title="Move up" onClick={() => move(index, -1)} disabled={index === 0}><ArrowUp size={15} /></button><button title="Move down" onClick={() => move(index, 1)} disabled={index === items.length - 1}><ArrowDown size={15} /></button></div><button className="icon-button" onClick={() => setExpanded(expanded === project.id ? null : project.id)} aria-label="Edit project">{expanded === project.id ? <X size={17} /> : <ChevronRight size={17} />}</button></div>{expanded === project.id && <div className="admin-item-form"><div className="admin-form-grid"><Field label="Project title" value={project.title} onChange={(v) => updateField(project, "title", String(v))} /><Field label="Category" value={project.category} onChange={(v) => updateField(project, "category", String(v))} /><Field label="Short description" value={project.description} onChange={(v) => updateField(project, "description", String(v))} multiline /><Field label="Video URL (YouTube / Vimeo)" value={project.videoUrl || ""} onChange={(v) => updateField(project, "videoUrl", String(v))} hint="Paste a YouTube or Vimeo video URL." /><label className="admin-field"><span>Video aspect ratio</span><select value={project.aspectRatio || "9 / 16"} onChange={(e) => updateField(project, "aspectRatio", e.target.value)}><option value="9 / 16">Portrait (9:16)</option><option value="16 / 9">Landscape (16:9)</option></select><small>Choose the original orientation of your video.</small></label><Field label="Postimages direct cover URL" value={project.coverImageUrl} onChange={(v) => updateField(project, "coverImageUrl", String(v))} hint="Paste the direct image link, usually beginning with https://i.postimg.cc/." /><Field label="Software (comma separated)" value={project.software.join(", ")} onChange={(v) => updateField(project, "software", String(v).split(",").map((s) => s.trim()).filter(Boolean))} /><Field label="Editing details" value={project.editingDetails} onChange={(v) => updateField(project, "editingDetails", String(v))} multiline /><Field label="Featured project" value={project.featured} onChange={(v) => v ? setFeatured(project.id) : updateField(project, "featured", false)} /><Field label="Autoplay when active" value={project.autoplay} onChange={(v) => updateField(project, "autoplay", Boolean(v))} /><Field label="Visible on website" value={project.visible} onChange={(v) => updateField(project, "visible", Boolean(v))} /></div>{project.coverImageUrl && <div className="cover-preview"><img src={project.coverImageUrl} alt="Project cover preview" onError={(e) => { e.currentTarget.style.display = "none"; }} /><span>Cover preview</span></div>}<div className="item-danger-row"><button className="text-danger" onClick={() => { if (window.confirm(`Delete “${project.title}”?`)) setItems((old) => old.filter((p) => p.id !== project.id)); }}><Trash2 size={15} /> Delete project</button><button className="text-link" onClick={() => setFeatured(project.id)}><Check size={15} /> Set as featured</button></div></div>}</article>)}<div className="editor-actions"><button className="button button-dark" onClick={() => onSave({ projects: items.map((p, i) => ({ ...p, order: i + 1 })) })} disabled={saving}><Save size={16} />{saving ? "Saving…" : "Save projects"}</button></div></div>;
}

function ServicesEditor({ value, onSave, saving }: { value: { services: Service[] }; onSave: (value: { services: Service[] }) => void; saving: boolean }) {
  const [items, setItems] = useState<Service[]>(value.services);
  useEffect(() => setItems(value.services), [value]);
  const patch = (id: string, field: keyof Service, next: unknown) => setItems((old) => old.map((item) => item.id === id ? { ...item, [field]: next } as Service : item));
  const add = () => setItems((old) => [...old, { id: `service-${Date.now()}`, title: "New service", description: "", icon: "clapperboard", visible: true, order: old.length + 1 }]);
  const move = (index: number, dir: -1 | 1) => setItems((old) => { const next = [...old]; const target = index + dir; if (target < 0 || target >= next.length) return old; [next[index], next[target]] = [next[target], next[index]]; return next.map((s, i) => ({ ...s, order: i + 1 })); });
  return <div className="admin-list-editor"><div className="list-toolbar"><p>Edit the services displayed on your portfolio.</p><button className="button button-accent" onClick={add}><Plus size={16} /> Add service</button></div>{items.map((service, index) => <article className="admin-item-card" key={service.id}><div className="admin-item-heading"><div className="service-admin-icon"><BriefcaseBusiness size={18} /></div><div className="admin-item-title"><strong>{service.title}</strong><span>{service.visible ? "Visible" : "Hidden"}</span></div><div className="order-controls"><button onClick={() => move(index, -1)} disabled={index === 0}><ArrowUp size={15} /></button><button onClick={() => move(index, 1)} disabled={index === items.length - 1}><ArrowDown size={15} /></button></div><button className="icon-button" onClick={() => setItems((old) => old.filter((s) => s.id !== service.id))} aria-label="Delete service"><Trash2 size={16} /></button></div><div className="admin-form-grid service-form-grid"><Field label="Title" value={service.title} onChange={(v) => patch(service.id, "title", String(v))} /><Field label="Description" value={service.description} onChange={(v) => patch(service.id, "description", String(v))} multiline /><Field label="Icon name" value={service.icon} onChange={(v) => patch(service.id, "icon", String(v))} hint="Available: film, clapperboard, shapes, mic-2, megaphone." /><Field label="Visible on website" value={service.visible} onChange={(v) => patch(service.id, "visible", Boolean(v))} /></div></article>)}<div className="editor-actions"><button className="button button-dark" onClick={() => onSave({ services: items.map((s, i) => ({ ...s, order: i + 1 })) })} disabled={saving}><Save size={16} />{saving ? "Saving…" : "Save services"}</button></div></div>;
}

export default function AdminDashboard() {
  const [active, setActive] = useState<ContentKey | "dashboard">("dashboard");
  const [content, setContent] = useState<SiteContent>(defaultContent);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");

  useEffect(() => {
    let alive = true;
    Promise.all((Object.keys(defaultContent) as ContentKey[]).map(async (key) => {
      const response = await fetch(`/api/admin/content/${key}`, { cache: "no-store" });
      if (!response.ok) throw new Error("Could not load admin content. Please sign in again.");
      return [key, await response.json()] as const;
    })).then((entries) => { if (alive) setContent(Object.fromEntries(entries) as SiteContent); })
      .catch((err) => { if (alive) setError(err instanceof Error ? err.message : "Could not load content."); })
      .finally(() => { if (alive) setLoading(false); });
    return () => { alive = false; };
  }, []);

  const save = async (key: ContentKey, value: SiteContent[ContentKey]) => {
    setSaving(true); setMessage(""); setError("");
    try {
      const response = await fetch(`/api/admin/content/${key}`, { method: "PUT", headers: { "Content-Type": "application/json" }, body: JSON.stringify(value) });
      const data = await response.json();
      if (!response.ok) throw new Error(data.error || "Save failed.");
      setContent((old) => ({ ...old, [key]: value }) as SiteContent); setMessage("Changes saved successfully.");
    } catch (err) { setError(err instanceof Error ? err.message : "Could not save changes."); }
    finally { setSaving(false); }
  };

  const logout = async () => { await fetch("/api/admin/logout", { method: "POST" }); window.location.href = "/admin/login"; };
  const selected = sections.find((s) => s.key === active);
  const projectCount = content.projects.projects.length;
  const visibleProjects = content.projects.projects.filter((p) => p.visible).length;
  const visibleServices = content.services.services.filter((s) => s.visible).length;

  return <main className="admin-app"><aside className="admin-sidebar"><a href="/" className="admin-brand">VYNFES<span>®</span><small>CONTROL ROOM</small></a><nav>{sections.map(({ key, label, icon: Icon }) => <button key={key} className={active === key ? "active" : ""} onClick={() => { setActive(key); setMessage(""); setError(""); }}><Icon size={17} />{label}</button>)}</nav><div className="sidebar-bottom"><a href="/" target="_blank"><ExternalLink size={15} /> View website</a><button onClick={logout}><LogOut size={15} /> Sign out</button></div></aside>
    <section className="admin-main"><header className="admin-topbar"><div><span className="eyebrow">VYNFES / ADMIN</span><h1>{selected?.label || "Dashboard"}</h1></div><a href="/" className="admin-view-link" target="_blank">View website <ExternalLink size={14} /></a></header>
      <div className="admin-mobile-nav">{sections.map(({ key, label }) => <button key={key} className={active === key ? "active" : ""} onClick={() => setActive(key)}>{label}</button>)}</div>
      {message && <div className="admin-alert success"><Check size={16} />{message}<button onClick={() => setMessage("")}><X size={14} /></button></div>}{error && <div className="admin-alert error"><CircleHelp size={16} />{error}<button onClick={() => setError("")}><X size={14} /></button></div>}
      {loading ? <div className="admin-loading">Loading your content…</div> : active === "dashboard" ? <div className="dashboard-content"><div className="dashboard-welcome"><div><span className="eyebrow">YOUR PORTFOLIO AT A GLANCE</span><h2>Good to have you here.</h2><p>Manage your work and keep your portfolio up to date.</p></div><span className="dashboard-orb">V.</span></div><div className="stats-grid"><div className="stat-card"><span>Total projects</span><strong>{projectCount}</strong><small>{visibleProjects} currently visible</small></div><div className="stat-card"><span>Active services</span><strong>{visibleServices}</strong><small>Displayed on your website</small></div><div className="stat-card"><span>Featured project</span><strong className="featured-stat">{content.projects.projects.find((p) => p.featured)?.title || "Not set"}</strong><small>Primary portfolio selection</small></div></div><div className="quick-actions"><h3>Quick actions</h3><div>{[{ key: "projects", text: "Manage projects", icon: Clapperboard }, { key: "appearance", text: "Update colors", icon: Palette }, { key: "contact", text: "Edit contact details", icon: Mail }].map(({ key, text, icon: Icon }) => <button key={key} onClick={() => setActive(key as ContentKey)}><Icon size={18} />{text}<ChevronRight size={16} /></button>)}</div></div><div className="admin-note"><CircleHelp size={17} /><p>Changes are saved to your configured JSON content storage. If GitHub storage is enabled, updates are committed to your repository.</p></div></div> : active === "projects" ? <ProjectsEditor value={content.projects} onSave={(v) => save("projects", v)} saving={saving} /> : active === "services" ? <ServicesEditor value={content.services} onSave={(v) => save("services", v)} saving={saving} /> : <SectionEditor section={active} value={content[active]} onSave={(v) => save(active, v)} saving={saving} />}
      <footer className="admin-footer">VYNFES® ADMIN <span>Content management</span></footer>
    </section></main>;
}
