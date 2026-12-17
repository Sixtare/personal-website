import Link from "next/link";
import type { ProjectData } from "../data/projects";

// Card linking to a project page. It carries the project's accent as light
// and shows its screenshot faded behind the text (styles in globals.css).
export default function ProjectCard({
  project,
  showStack = false,
}: {
  project: ProjectData;
  showStack?: boolean; // list the main technologies under the title
}) {
  return (
    <Link
      href={`/projects/${project.slug}`}
      className="project-card group"
      style={{ "--accent": project.accent } as React.CSSProperties}
    >
      {project.imageUrl && (
        <img src={project.imageUrl} alt="" aria-hidden="true" className="project-card__shot" />
      )}
      <div className="flex flex-1 flex-col">
        <div className="flex items-start justify-between gap-3">
          <span className="font-mono text-xs leading-snug" style={{ color: project.accent }}>
            {project.label}
          </span>
          <svg className="project-card__arrow mt-0.5 h-4 w-4 shrink-0" fill="none" stroke="currentColor" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M7 17L17 7M9 7h8v8" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
          </svg>
        </div>
        <h3 className="mt-auto pt-6 text-xl font-semibold tracking-tight text-white">{project.title}</h3>
        {showStack && (
          <p className="mt-1 truncate text-xs text-zinc-500">{project.stack.slice(0, 2).join(", ")}</p>
        )}
      </div>
    </Link>
  );
}
