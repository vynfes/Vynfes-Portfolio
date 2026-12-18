
"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import type { CSSProperties } from "react";
import { ArrowDown, ArrowLeft, ArrowRight, ArrowUpRight, Clapperboard, Film, Mail, Megaphone, Menu, MessageCircle, Mic2, Play, Send, Shapes, X } from "lucide-react";
import type { Project, SiteContent } from "@/lib/types";
import { normalizeYouTubeEmbed, normalizeVimeoEmbed } from "@/lib/validation";

function contactLinks(contact: SiteContent["contact"]) {
  const digits = contact.whatsapp.replace(/[^0-9]/g, "");
  const telegram = contact.telegram.startsWith("http") ? contact.telegram : `https://t.me/${contact.telegram.replace(/^@/, "")}`;
  return [
    { label: "WhatsApp", href: `https://wa.me/${digits}`, icon: MessageCircle },
    { label: "Email", href: `mailto:${contact.email}`, icon: Mail },
    { label: "Telegram", href: telegram, icon: Send },
  ];
}

function VideoFrame({ project }: { project: Project }) {
  const isVimeo = /vimeo\.com/.test(project.videoUrl);

  const embed = useMemo(() => {
    try {
      return isVimeo
        ? normalizeVimeoEmbed(project.videoUrl)
        : normalizeYouTubeEmbed(project.videoUrl);
    } catch {
      return null;
    }
  }, [project.videoUrl, isVimeo]);

  if (!embed) return null;

  const params = isVimeo
    ? new URLSearchParams({
        autoplay: "1",
        muted: "0",
        playsinline: "1",
        controls: "1",
        title: "0",
        byline: "0",
        portrait: "0",
      })
    : new URLSearchParams({
        autoplay: "1",
        mute: "0",
        playsinline: "1",
        enablejsapi: "1",
        controls: "1",
        rel: "0",
        modestbranding: "1",
      });

  return (
    <div className="video-frame">
      <iframe
        title={project.title}
        src={`${embed}?${params.toString()}`}
        allow="autoplay; fullscreen; encrypted-media; picture-in-picture"
        loading="eager"
      />
    </div>
  );
}

function WorkModal({ onClose, contact }: { onClose: () => void; contact: SiteContent["contact"] }) {
  const links = contactLinks(contact);

  useEffect(() => {
    const onKey = (event: KeyboardEvent) => {
      if (event.key === "Escape") onClose();
    };

    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";

    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [onClose]);

  return (
    <div className="modal-backdrop" onMouseDown={(event) => {
      if (event.target === event.currentTarget) onClose();
    }}>
      <section className="contact-modal" role="dialog" aria-modal="true" aria-labelledby="contact-modal-title">
        <button className="modal-close" type="button" onClick={onClose} aria-label="Close contact options">
          <X size={20} />
        </button>

        <span className="eyebrow">GET IN TOUCH</span>
        <h2 id="contact-modal-title">{contact.modalTitle}</h2>
        <p>{contact.modalDescription}</p>

        <div className="modal-links">
          {links.map(({ label, href, icon: Icon }) => (
            <a href={href} target={label === "Email" ? undefined : "_blank"} rel="noreferrer" key={label}>
              <span className="contact-icon"><Icon size={19} /></span>
              <strong>{label}</strong>
              <ArrowUpRight size={17} className="modal-arrow" />
            </a>
          ))}
        </div>
      </section>
    </div>
  );
}

const serviceIcons: Record<string, typeof Film> = {
  film: Film,
  clapperboard: Clapperboard,
  shapes: Shapes,
  "mic-2": Mic2,
  megaphone: Megaphone
};

export default function Portfolio({ content }: { content: SiteContent }) {
  const {
    hero,
    projects: projectData,
    services: serviceData,
    about,
    contact,
    appearance,
    footer,
    general,
    sections
  } = content;

  const projects = [...projectData.projects]
    .filter((p) => p.visible)
    .sort((a, b) => a.order - b.order);

  const services = [...serviceData.services]
    .filter((s) => s.visible)
    .sort((a, b) => a.order - b.order);

  const featuredIndex = Math.max(0, projects.findIndex((p) => p.featured));

  const [activeIndex, setActiveIndex] = useState(featuredIndex);
  const [modalOpen, setModalOpen] = useState(false);
  const [manualPlay, setManualPlay] = useState(false);
  const [mobileMenu, setMobileMenu] = useState(false);

  const carouselRef = useRef<HTMLDivElement>(null);
  const cardRefs = useRef<(HTMLElement | null)[]>([]);

  useEffect(() => {
    setActiveIndex(featuredIndex);

    const root = carouselRef.current;
    const card = cardRefs.current[featuredIndex];

    if (root && card) {
      const rootCenter = root.getBoundingClientRect().left + root.clientWidth / 2;
      const cardCenter = card.getBoundingClientRect().left + card.clientWidth / 2;

      root.scrollTo({
        left: root.scrollLeft + cardCenter - rootCenter,
        behavior: "smooth",
      });
    }
  }, [featuredIndex]);

  const goTo = (index: number) => {
    const nextIndex = Math.min(projects.length - 1, Math.max(0, index));
    const root = carouselRef.current;
    const card = cardRefs.current[nextIndex];

    setManualPlay(false);
    setActiveIndex(nextIndex);

    if (root && card) {
      const rootCenter = root.getBoundingClientRect().left + root.clientWidth / 2;
      const cardCenter = card.getBoundingClientRect().left + card.clientWidth / 2;

      root.scrollTo({
        left: root.scrollLeft + cardCenter - rootCenter,
        behavior: "smooth",
      });
    }
  };

  const onCarouselScroll = () => {
    const root = carouselRef.current;
    if (!root) return;

    const rootCenter = root.getBoundingClientRect().left + root.clientWidth / 2;
    let closest = activeIndex;
    let distance = Infinity;

    cardRefs.current.forEach((card, index) => {
      if (!card) return;

      const rect = card.getBoundingClientRect();
      const d = Math.abs(rect.left + rect.width / 2 - rootCenter);

      if (d < distance) {
        distance = d;
        closest = index;
      }
    });

    if (closest !== activeIndex) {
      setManualPlay(false);
      setActiveIndex(closest);
    }
  };

  const themeStyle = {
    "--accent": appearance.accent,
    "--page-bg": appearance.background,
    "--ink": appearance.text,
    "--muted": appearance.muted,
  } as CSSProperties;

  return (
    <main className="site-shell" style={themeStyle}>
      <header className="site-header wrap">
        <a className="wordmark" href="#top" aria-label="Vynfes home">
          {hero.brand.toUpperCase()}<span>®</span>
        </a>

        <nav className={mobileMenu ? "main-nav is-open" : "main-nav"} aria-label="Main navigation">
          <a href="#work" onClick={() => setMobileMenu(false)}>{sections.navWork}</a>
          <a href="#services" onClick={() => setMobileMenu(false)}>{sections.navServices}</a>
          <a href="#about" onClick={() => setMobileMenu(false)}>{sections.navAbout}</a>
          <a href="#contact" onClick={() => setMobileMenu(false)}>{sections.navContact}</a>
        </nav>

        <button className="header-cta" onClick={() => setModalOpen(true)}>
          {contact.headerCtaLabel} <ArrowUpRight size={15} />
        </button>

        <button className="mobile-menu-button" onClick={() => setMobileMenu((v) => !v)} aria-label="Toggle menu">
          {mobileMenu ? <X /> : <Menu />}
        </button>
      </header>

      <section className="hero wrap" id="top">
        <div className="identity-pill">
          <span className="identity-avatar">
            {about.profileImageUrl ? <img src={about.profileImageUrl} alt="Vynfes profile" /> : "V"}
          </span>
          <span className="identity-name">
            {hero.brand}<small>{hero.role}</small>
          </span>
          <span className="identity-dot" />
        </div>

        <div className="hero-copy">
          <span className="eyebrow">{sections.heroEyebrow}</span>
          <h1>{hero.title}</h1>
          <p>{hero.description}</p>

          <div className="hero-actions">
            {hero.showWorkWithMe && (
              <button className="button button-accent" onClick={() => setModalOpen(true)}>
                {hero.workWithMeLabel} <ArrowUpRight size={17} />
              </button>
            )}

            {hero.showMyWorks && (
              <a className="button button-dark" href="#work">
                {hero.myWorksLabel} <ArrowDown size={16} />
              </a>
            )}
          </div>
        </div>

        <div className="hero-bottomline">
          <span>STORY FIRST. ALWAYS.</span>
          <span>SCROLL TO EXPLORE <ArrowDown size={14} /></span>
        </div>
      </section>

      <section className="section work-section" id="work">
        <div className="wrap section-heading-row">
          <div>
            <span className="eyebrow">{sections.workEyebrow}</span>
            <h2>{sections.workTitle}<span className="accent-period">.</span></h2>
          </div>
          <p>{sections.workDescription}</p>
        </div>

        {projects.length ? (
          <div className="carousel-shell wrap">
            <div className="carousel-controls">
              <span>
                {String(activeIndex + 1).padStart(2, "0")} <i>/</i> {String(projects.length).padStart(2, "0")}
              </span>

              <div>
                <button onClick={() => goTo(activeIndex - 1)} disabled={activeIndex === 0} aria-label="Previous project">
                  <ArrowLeft />
                </button>
                <button onClick={() => goTo(activeIndex + 1)} disabled={activeIndex === projects.length - 1} aria-label="Next project">
                  <ArrowRight />
                </button>
              </div>
            </div>

            <div className="project-track" ref={carouselRef} onScroll={onCarouselScroll}>
              {projects.map((project, index) => {
                const isActive = index === activeIndex;
                const shouldAutoplay = isActive && project.autoplay && general.defaultAutoplay;
                const showPlayer = isActive && (shouldAutoplay || manualPlay) && Boolean(project.videoUrl);

                return (
                  <article
                    className={`project-card ${isActive ? "is-active" : ""}`}
                    key={project.id}
                    ref={(node) => { cardRefs.current[index] = node; }}
                  >
                    <div className="project-media" style={{ aspectRatio: project.aspectRatio || "9 / 16" }}>
                      {showPlayer ? (
                        <VideoFrame project={project} />
                      ) : (
                        <>
                          {project.coverImageUrl ? (
                            <img
                              className="project-cover"
                              src={project.coverImageUrl}
                              alt={`${project.title} cover`}
                              loading="lazy"
                            />
                          ) : (
                            <div className="project-placeholder">
                              <span>VYNFES</span>
                              <small>PROJECT PREVIEW</small>
                            </div>
                          )}

                          {project.videoUrl && (
                            <button
                              className="project-play"
                              onClick={() => {
                                setActiveIndex(index);
                                setManualPlay(true);
                              }}
                              aria-label={`Play ${project.title}`}
                            >
                              <Play fill="currentColor" size={20} />
                            </button>
                          )}
                        </>
                      )}

                      {project.featured && <span className="featured-tag">FEATURED</span>}
                    </div>

                    <div className="project-info">
                      <div>
                        <span className="project-category">{project.category || "VIDEO EDITING"}</span>
                        <h3>{project.title}</h3>
                        <p>{project.description}</p>
                      </div>
                      <span className="project-index">{String(index + 1).padStart(2, "0")}</span>
                    </div>

                    {project.editingDetails && (
                      <details className="project-details">
                        <summary>Editing details</summary>
                        <p>{project.editingDetails}</p>
                        {project.software.length > 0 && <small>{project.software.join(" · ")}</small>}
                      </details>
                    )}
                  </article>
                );
              })}
            </div>

            <div className="carousel-progress">
              <span style={{ width: `${((activeIndex + 1) / projects.length) * 100}%` }} />
            </div>
          </div>
        ) : (
          <div className="wrap empty-work">
            <div className="empty-work-mark"><Clapperboard size={25} /></div>
            <h3>Projects are on the way.</h3>
            <p>Selected work will appear here soon.</p>
          </div>
        )}
      </section>

      <section className="section services-section wrap" id="services">
        <div className="section-heading-row">
          <div>
            <span className="eyebrow">{sections.servicesEyebrow}</span>
            <h2>{sections.servicesTitle}<span className="accent-period">.</span></h2>
          </div>
          <p>{sections.servicesDescription}</p>
        </div>

        <div className="services-grid">
          {services.map((service, index) => {
            const Icon = serviceIcons[service.icon] || Clapperboard;

            return (
              <article className="service-card" key={service.id}>
                <div className="service-card-top">
                  <span className="service-icon"><Icon size={20} /></span>
                  <span className="service-number">0{index + 1}</span>
                </div>
                <h3>{service.title}</h3>
                <p>{service.description}</p>
                <span className="service-line" />
              </article>
            );
          })}
        </div>
      </section>

      <section className="section about-section" id="about">
        <div className="wrap about-layout">
          <div className="about-image-wrap">
            {about.profileImageUrl ? (
              <img src={about.profileImageUrl} alt="Vynfes portrait" loading="lazy" />
            ) : (
              <div className="about-image-placeholder">
                <span>V</span>
                <small>YOUR PORTRAIT</small>
              </div>
            )}
            <span className="image-caption">VYNFES / VIDEO EDITOR</span>
          </div>

          <div className="about-copy">
            <span className="eyebrow">{sections.aboutEyebrow}</span>
            <h2>{about.title}<span className="accent-period">.</span></h2>
            <div className="about-description">
              {about.description.split("\n").map((line, index) =>
                line ? <p key={index}>{line}</p> : <div className="about-space" key={index} />
              )}
            </div>
            <button className="text-link" onClick={() => setModalOpen(true)}>
              {contact.aboutCtaLabel} <ArrowUpRight size={16} />
            </button>
          </div>
        </div>
      </section>

      <section className="section contact-section wrap" id="contact">
        <div className="contact-panel">
          <div>
            <span className="eyebrow">{sections.contactEyebrow}</span>
            <h2>{contact.sectionTitle}<span className="accent-period">.</span></h2>
            <p>{contact.sectionDescription}</p>
          </div>
          <button className="button button-accent" onClick={() => setModalOpen(true)}>
            {contact.contactButtonLabel} <ArrowUpRight size={17} />
          </button>
          <span className="contact-decoration">V.</span>
        </div>
      </section>

      <footer className="site-footer wrap">
        <a className="wordmark" href="#top">
          {hero.brand.toUpperCase()}<span>®</span>
        </a>
        <p>{footer.note}</p>

        <div className="footer-links">
          {footer.showWhatsApp && <a href={contactLinks(contact)[0].href} target="_blank" rel="noreferrer">WhatsApp</a>}
          {footer.showEmail && <a href={`mailto:${contact.email}`}>Email</a>}
          {footer.showTelegram && <a href={contactLinks(contact)[2].href} target="_blank" rel="noreferrer">Telegram</a>}
          <a className="admin-link" href="/admin/login">Admin</a>
        </div>

        <span className="copyright">© {new Date().getFullYear()} Vynfes. All rights reserved.</span>
      </footer>

      {modalOpen && <WorkModal contact={contact} onClose={() => setModalOpen(false)} />}
    </main>
  );
}
