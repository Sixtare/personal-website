import Image from "next/image";
import Link from "next/link";
import AnimatedTitle from "../components/AnimatedTitle";
import AnimatedSection from "../components/AnimatedSection";
import ProjectGrid from "../components/ProjectGrid";
import { projects } from "../data/projects";

const STACK = [
  { name: "Frontend", dot: "bg-pink-400", items: ["React", "Next.js", "Tailwind CSS", "JavaScript", "TypeScript"] },
  { name: "Backend", dot: "bg-teal-400", items: ["Java", "Spring Boot", "Python", "SQL Server"] },
  { name: "DevOps & Cloud", dot: "bg-purple-500", items: ["GCP", "Docker", "Linux", "Git"] },
];

const EDUCATION = [
  { course: "Engenharia de Software", school: "Centro Universitário Leonardo da Vinci - UNIASSELVI", period: "01/2026 — Atual", current: true },
  { course: "Técnico em Eletromecânica", school: "Escola Técnica Estadual Santa Cruz", period: "01/2011 — 12/2013", current: false },
];

export default function Home() {
  return (
    <div className="flex flex-col items-center justify-start py-20 px-4 md:px-0 w-full">
      <main className="w-full max-w-6xl xl:max-w-[76rem] mx-auto space-y-12 mb-32" data-purpose="portfolio-container">
        <AnimatedSection as="header" className="w-full mb-16 text-center" dataPurpose="profile-section" direction="top" delay={200}>
          <div className="flex flex-col items-center space-y-6">
            <div className="relative w-32 h-32 rounded-full overflow-hidden border-4 border-accent-gray shadow-xl">
              <img 
                alt="Avatar" 
                className="w-full h-full object-cover" 
                src="/picture.webp" 
              />
            </div>
            <AnimatedTitle />
          </div>
        </AnimatedSection>

        <div className="grid grid-cols-1 xl:grid-cols-12 gap-12 xl:gap-x-20 items-start px-4 md:px-4">
          {/* LEFT COLUMN */}
          <div className="xl:col-span-7 space-y-16">
            <AnimatedSection className="flex flex-col md:flex-row gap-4" dataPurpose="about-section" direction="left" delay={300}>
              <div className="label-column">/about</div>
              <div className="flex-1 space-y-4 text-text-dim leading-relaxed max-w-[65ch]">
                <p>Estudante de engenharia de software na UNIASSELVI, curioso e apaixonado por&nbsp;<span className="tag-pill bg-accent-gray">Tecnologia</span>&nbsp;,<span className="tag-pill bg-accent-gray">Jogos</span>&nbsp;e&nbsp;<span className="tag-pill bg-accent-gray">IA</span>&nbsp;.</p>
                <p>Com foco principal no desenvolvimento back-end e no ecossistema Java, gosto de projetar arquiteturas limpas e explorar a integração de APIs com bancos de dados.</p>
              </div>
            </AnimatedSection>

            <AnimatedSection className="flex flex-col md:flex-row gap-4" dataPurpose="projects-section" direction="bottom" delay={400}>
              <div className="label-column">/projects</div>
              <div className="flex-1 space-y-6">
                <ProjectGrid projects={Object.values(projects)} />
              </div>
            </AnimatedSection>
          </div>

          {/* RIGHT COLUMN */}
          <div className="xl:col-span-5 space-y-16 w-full">
            <AnimatedSection className="flex flex-col md:flex-row xl:flex-col gap-4" dataPurpose="habilidades-section" direction="right" delay={500}>
              <div className="label-column">/stack</div>
              <div className="panel flex-1 min-w-0 px-5 py-1">
                {STACK.map((group, i) => (
                  <div
                    key={group.name}
                    className={`flex flex-col gap-3 py-4 ${i > 0 ? "border-t border-white/[0.06]" : ""}`}
                  >
                    <h4 className="flex items-center gap-2 text-sm font-medium text-zinc-200">
                      <span className={`h-1.5 w-1.5 rounded-full ${group.dot}`}></span>
                      {group.name}
                    </h4>
                    <div className="flex flex-wrap gap-1.5">
                      {group.items.map((item) => (
                        <span key={item} className="chip">{item}</span>
                      ))}
                    </div>
                  </div>
                ))}
              </div>
            </AnimatedSection>

            <AnimatedSection className="flex flex-col md:flex-row xl:flex-col gap-4" dataPurpose="educacao-section" direction="right" delay={600}>
              <div className="label-column">/education</div>
              <ol className="panel flex-1 min-w-0 p-6">
                {EDUCATION.map((entry) => (
                  <li key={entry.course} className="timeline-item">
                    <span className={`timeline-node ${entry.current ? "timeline-node--current" : ""}`} aria-hidden="true"></span>
                    <h4 className="text-sm font-semibold text-white">{entry.course}</h4>
                    <p className="mt-1 text-xs leading-relaxed text-text-dim">{entry.school}</p>
                    <p className={`mt-2 text-xs tabular-nums ${entry.current ? "text-teal-300/80" : "text-zinc-500"}`}>
                      {entry.period}
                    </p>
                  </li>
                ))}
              </ol>
            </AnimatedSection>
          </div>
        </div>
      </main>


    </div>
  );
}
