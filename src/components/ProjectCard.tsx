import Link from "next/link";
import type { ProjectData } from "../data/projects";

// Card linking to a project page. It carries the project's accent as light
// and shows its screenshot faded behind the text (styles in globals.css).
export default function ProjectCard({ project }: { project: ProjectData }) {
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
        <span className="text-xs font-medium leading-snug" style={{ color: project.accent }}>
          {project.label}
        </span>
        <h3 className="mt-auto pt-6 text-xl font-semibold tracking-tight text-white">{project.title}</h3>
        <p className="mt-1 truncate text-xs text-zinc-500">{project.stack.slice(0, 2).join(", ")}</p>
      </div>
    </Link>
  );
}
