"use client";

import { use, useEffect, useState } from "react";
import { createPortal } from "react-dom";
import { notFound } from "next/navigation";
import Link from "next/link";
import { projects } from "../../../data/projects";
import AnimatedSection from "../../../components/AnimatedSection";
import ProjectCard from "../../../components/ProjectCard";
import SpectrumHero from "../../../components/SpectrumHero";

interface ProjectPageProps {
  params: Promise<{ slug: string }>;
}

const SLUGS = Object.keys(projects);

export default function ProjectPage({ params }: ProjectPageProps) {
  const { slug } = use(params);
  const project = projects[slug];

  if (!project) {
    notFound();
  }

  const [leftPosition, setLeftPosition] = useState<string>("1rem");
  const [mounted, setMounted] = useState(false);

  // Dynamically calculate the left position of the back button to center it in the left margin
  useEffect(() => {
    setMounted(true);
    const handleResize = () => {
      const width = window.innerWidth;
      if (width >= 1200) {
        const calculated = (width - 1152) / 4 + 16;
        setLeftPosition(`${calculated}px`);
      } else {
        setLeftPosition("1rem");
      }
    };

    handleResize();
    window.addEventListener("resize", handleResize);
    return () => window.removeEventListener("resize", handleResize);
  }, []);

  // Set page title dynamically on the client side
  useEffect(() => {
    document.title = `${project.title} | Project Details`;
  }, [project.title]);

  // Neighbours wrap around, so every project has a previous and a next one.
  const index = SLUGS.indexOf(slug);
  const prev = projects[SLUGS[(index - 1 + SLUGS.length) % SLUGS.length]];
  const next = projects[SLUGS[(index + 1) % SLUGS.length]];

  const primaryLink = project.demoUrl
    ? { href: project.demoUrl, text: "Visitar site" }
    : { href: project.githubUrl, text: "Ver no GitHub" };
  const secondaryLink = project.demoUrl ? { href: project.githubUrl, text: "Ver no GitHub" } : null;

  return (
    <div
      className="project-page min-h-screen text-[#e5e2e1] font-sans selection:bg-white selection:text-black"
      style={{ "--accent": project.accent } as React.CSSProperties}
    >
      {/* Center Left Back Button (md and up, where the side margin can hold it) */}
      {mounted && createPortal(
        <div
          className="fixed top-1/2 -translate-y-1/2 z-50 transition-[left] duration-300 hidden md:block"
          style={{ left: leftPosition }}
        >
          <AnimatedSection
            direction="left"
            delay={100}
          >
            <Link
              href="/"
              className="group flex items-center justify-center w-12 h-12 rounded-full border border-card-border bg-dark-bg/80 backdrop-blur-md transition-all duration-300 hover:border-white/20 hover:bg-card-bg shadow-lg"
              aria-label="Voltar para a página principal"
              title="Voltar para a página principal"
            >
              <span className="material-symbols-outlined text-text-dim group-hover:text-white transition-transform duration-300 group-hover:-translate-x-1 text-2xl">
                arrow_back
              </span>
            </Link>
          </AnimatedSection>
        </div>,
        document.body
      )}

      {/* Header: title, actions and the project's screenshot */}
      <AnimatedSection as="header" direction="top" delay={200} className="max-w-6xl mx-auto px-6 md:px-20 pt-8 md:pt-24 mb-16 text-left">
        {/* On small screens the floating button would cover content, so it sits here instead */}
        <Link
          href="/"
          className="md:hidden -ml-2 mb-10 inline-flex items-center gap-1.5 rounded-lg px-2 py-1.5 text-sm text-zinc-400 hover:text-white focus-visible:outline-2 focus-visible:outline-[var(--accent)]"
        >
          <span className="material-symbols-outlined text-lg" aria-hidden="true">arrow_back</span>
          Voltar
        </Link>
        <div className="flex flex-col gap-6 md:flex-row md:items-end md:justify-between mb-10">
          <div>
            <p className="text-sm font-medium mb-4" style={{ color: project.accent }}>
              {project.label}
            </p>
            <h1 className="text-4xl md:text-6xl font-bold tracking-tight text-white mb-3 leading-none">
              {project.title}
            </h1>
            <p className="text-zinc-400 text-lg md:text-xl font-light max-w-2xl">
              {project.subtitle}
            </p>
          </div>
          <div className="flex flex-wrap gap-3 shrink-0">
            <a className="btn btn--primary" href={primaryLink.href} target="_blank" rel="noopener noreferrer">
              {primaryLink.text}
            </a>
            {secondaryLink && (
              <a className="btn btn--ghost" href={secondaryLink.href} target="_blank" rel="noopener noreferrer">
                {secondaryLink.text}
              </a>
            )}
          </div>
        </div>

        {project.imageUrl && (
          <div className="hero-shot">
            <img
              src={project.imageUrl}
              alt={`Tela do ${project.title}`}
              className="block w-full h-full object-cover"
            />
            {project.heroType === "multiwave-tui" && <SpectrumHero />}
          </div>
        )}
      </AnimatedSection>

      <main className="max-w-6xl mx-auto px-6 md:px-20 pb-24">
        {/* Overview: what it is, and what it's made of */}
        <div className="grid grid-cols-1 md:grid-cols-12 gap-8 lg:gap-12 mb-20 items-start">
          <AnimatedSection direction="left" delay={300} className="md:col-span-8">
            <p className="section-label mb-4">/sobre</p>
            <p className="text-xl md:text-2xl text-white font-medium leading-snug mb-6 max-w-[38ch] text-pretty">
              {project.tagline}
            </p>
            <p className="text-base md:text-lg text-zinc-400 leading-relaxed text-pretty font-light max-w-[65ch]">
              {project.longDescription}
            </p>
          </AnimatedSection>

          <AnimatedSection direction="right" delay={500} className="md:col-span-4 panel p-6 space-y-5">
            <div>
              <p className="text-xs text-zinc-500 mb-1.5">Função</p>
              <p className="text-sm text-zinc-100 font-medium">{project.role}</p>
            </div>
            <div className="border-t border-white/[0.06] pt-5">
              <p className="text-xs text-zinc-500 mb-3">Tecnologias</p>
              <div className="flex flex-wrap gap-1.5">
                {project.stack.map((tech) => (
                  <span key={tech} className="chip">{tech}</span>
                ))}
              </div>
            </div>
          </AnimatedSection>
        </div>

        {/* Features */}
        <section className="mb-20">
          <AnimatedSection direction="bottom" delay={400}>
            <p className="section-label mb-6">/funcionalidades</p>
          </AnimatedSection>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {project.features.map((feature, idx) => (
              <AnimatedSection
                key={feature.title}
                direction="bottom"
                delay={400 + (idx * 100)}
                className="panel p-6 text-left"
              >
                <div className="feature-icon mb-5">
                  <span className="material-symbols-outlined text-xl" aria-hidden="true">{feature.icon}</span>
                </div>
                <h3 className="text-base font-semibold text-white mb-2">{feature.title}</h3>
                <p className="text-sm text-zinc-400 leading-relaxed">{feature.description}</p>
              </AnimatedSection>
            ))}
          </div>
        </section>

        {/* Other projects */}
        <AnimatedSection as="nav" direction="bottom" delay={600} className="border-t border-white/[0.06] pt-10" >
          <p className="section-label mb-6">/outros projetos</p>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div>
              <p className="text-xs text-zinc-500 mb-2">Anterior</p>
              <ProjectCard project={prev} />
            </div>
            <div>
              <p className="text-xs text-zinc-500 mb-2 md:text-right">Próximo</p>
              <ProjectCard project={next} />
            </div>
          </div>
        </AnimatedSection>
      </main>
    </div>
  );
}
