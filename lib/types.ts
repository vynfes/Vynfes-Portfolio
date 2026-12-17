export type HeroContent = {
  brand: string; role: string; title: string; description: string;
  showMyWorks: boolean; showWorkWithMe: boolean;
  myWorksLabel: string; workWithMeLabel: string;
};
export type Project = {
  id: string;
  title: string;
  description: string;
  videoUrl: string;
  aspectRatio: "9 / 16" | "16 / 9";
  coverImageUrl: string;
  category: string;
  software: string[];
  editingDetails: string;
  featured: boolean;
  autoplay: boolean;
  visible: boolean;
  order: number;
};

export type Service = {
  id: string; title: string; description: string; icon: string;
  visible: boolean; order: number;
};
export type SiteContent = {
  hero: HeroContent;
  projects: { projects: Project[] };
  services: { services: Service[] };
  about: { title: string; description: string; profileImageUrl: string };
  contact: { whatsapp: string; email: string; telegram: string; sectionTitle: string; sectionDescription: string; modalTitle: string; modalDescription: string; headerCtaLabel: string; contactButtonLabel: string; aboutCtaLabel: string };
  appearance: { accent: string; background: string; text: string; muted: string };
  footer: { note: string; showEmail: boolean; showTelegram: boolean; showWhatsApp: boolean };
  general: { siteTitle: string; siteDescription: string; defaultAutoplay: boolean; carouselAspectRatio: string };
  sections: { heroEyebrow: string; workEyebrow: string; workTitle: string; workDescription: string; servicesEyebrow: string; servicesTitle: string; servicesDescription: string; aboutEyebrow: string; contactEyebrow: string; navWork: string; navServices: string; navAbout: string; navContact: string };
};
export type ContentKey = keyof SiteContent;
