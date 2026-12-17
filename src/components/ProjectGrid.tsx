"use client";

import { useLayoutEffect, useRef, useState } from "react";
import ProjectCard from "./ProjectCard";
import type { ProjectData } from "../data/projects";

const INITIAL = 4;
const PEEK_HEIGHT = "6rem"; // 1rem row gap + about the top half of a card

// Shows the first projects in full. When there are more, the next ones
// peek out below (top half, fading down) and "Show more" reveals the rest.
export default function ProjectGrid({ projects }: { projects: ProjectData[] }) {
  const [expanded, setExpanded] = useState(false);
  // "none" once fully open, so hover lift and focus rings aren't clipped.
  const [maxHeight, setMaxHeight] = useState<string>(PEEK_HEIGHT);
  const restRef = useRef<HTMLDivElement>(null);

  const first = projects.slice(0, INITIAL);
  const rest = projects.slice(INITIAL);

  useLayoutEffect(() => {
    const el = restRef.current;
    if (!el) return;
    if (expanded) {
      setMaxHeight(`${el.scrollHeight}px`);
    } else if (maxHeight === "none") {
      // Collapse from a fixed height, otherwise there's nothing to animate from.
      setMaxHeight(`${el.scrollHeight}px`);
      requestAnimationFrame(() => requestAnimationFrame(() => setMaxHeight(PEEK_HEIGHT)));
    } else {
      setMaxHeight(PEEK_HEIGHT);
    }
    // maxHeight is read only to pick the collapse path, so it's not a dependency.
  }, [expanded]);

  return (
    <div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {first.map((project) => (
          <ProjectCard key={project.slug} project={project} />
        ))}
      </div>

      {rest.length > 0 && (
        <>
          <div
            ref={restRef}
            id="more-projects"
            className={`project-rest ${expanded ? "is-open" : ""}`}
            style={{ maxHeight }}
            inert={!expanded}
            onTransitionEnd={(e) => {
              if (e.propertyName === "max-height" && expanded) setMaxHeight("none");
            }}
          >
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 pt-4">
              {rest.map((project) => (
                <ProjectCard key={project.slug} project={project} />
              ))}
            </div>
          </div>

          <div className="flex justify-center pt-6">
            <button
              type="button"
              onClick={() => setExpanded((v) => !v)}
              aria-expanded={expanded}
              aria-controls="more-projects"
              className="flex items-center gap-2 px-4 py-2 bg-accent-gray text-text-dim text-sm rounded-lg hover:text-white transition-colors border border-transparent hover:border-white/10 focus-visible:outline-2 focus-visible:outline-white/60 focus-visible:outline-offset-2"
            >
              {expanded ? "Show less" : "Show more"}
              <svg
                className={`w-4 h-4 transition-transform duration-300 ${expanded ? "rotate-180" : ""}`}
                fill="none"
                stroke="currentColor"
                viewBox="0 0 24 24"
                aria-hidden="true"
              >
                <path d="M19 9l-7 7-7-7" strokeLinecap="round" strokeLinejoin="round" strokeWidth="2" />
              </svg>
            </button>
          </div>
        </>
      )}
    </div>
  );
}
