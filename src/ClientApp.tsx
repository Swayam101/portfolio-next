"use client";

import dynamic from "next/dynamic";
import "@/lib/gsap"; // Register GSAP ScrollTrigger globally
import { Loader } from "@/components/ui/Loader";
import { Header } from "@/components/layout/Header";
import { FloatingNav } from "@/components/layout/FloatingNav";
import { HeroSection } from "@/sections/HeroSection";
import { FooterSection } from "@/sections/FooterSection";
import { AnnouncementTape } from "@/sections/AnnouncementTape";
import type { Announcement } from "@/data/announcement";

// Lazy-load below-the-fold sections — smaller initial bundle, animations run on mount
const AboutMeSection = dynamic(() => import("@/sections/AboutMeSection").then((m) => m.AboutMeSection), { ssr: true });
const CTASection = dynamic(() => import("@/sections/CTASection").then((m) => m.CTASection), { ssr: true });
const ContactFormSection = dynamic(() => import("@/sections/ContactFormSection").then((m) => m.ContactFormSection), { ssr: true });
const ProjectsSection = dynamic(() => import("@/sections/ProjectsSection").then((m) => m.ProjectsSection), { ssr: true });
const FaqSection = dynamic(() => import("@/sections/FaqSection").then((m) => m.FaqSection), { ssr: true });
const WhyWorkWithMeSection = dynamic(() => import("@/sections/WhyWorkWithMeSection").then((m) => m.WhyWorkWithMeSection), { ssr: true });

export const ClientApp = ({ announcement }: { announcement: Announcement | null }) => {
  return (
    <>
      <Loader />
      <main className="overflow-x-hidden">
        <FloatingNav />
        <Header />
        <HeroSection />
        {announcement && <AnnouncementTape announcement={announcement} />}
        <AboutMeSection />
        <CTASection />
        <ContactFormSection />
        <ProjectsSection />
        <WhyWorkWithMeSection />
        <FaqSection />
        <FooterSection />
      </main>
    </>
  );
};
