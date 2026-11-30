"use client";

import UnderConstructionOverlay from "./UnderConstructionOverlay";

const PIXEL_ACCENT_CELLS = [
  { x: 0, y: 0, delay: "0s", opacity: 0.22 },
  { x: 2, y: 0, delay: "0.6s", opacity: 0.35 },
  { x: 4, y: 0, delay: "1.2s", opacity: 0.18 },
  { x: 1, y: 1, delay: "0.3s", opacity: 0.32 },
  { x: 3, y: 1, delay: "0.9s", opacity: 0.26 },
  { x: 5, y: 1, delay: "1.5s", opacity: 0.2 },
  { x: 0, y: 2, delay: "1.1s", opacity: 0.16 },
  { x: 2, y: 2, delay: "0.4s", opacity: 0.28 },
  { x: 4, y: 2, delay: "0.8s", opacity: 0.34 },
];

export default function ProjectsCard() {
  return (
    <div
      aria-disabled="true"
      className="bento-card bento-card-2 relative flex h-full w-full flex-col justify-between overflow-hidden rounded-2xl p-6 text-left md:p-7"
    >
      <div
        inert={true}
        aria-hidden="true"
        className="pointer-events-none flex h-full w-full select-none flex-col justify-between opacity-65 blur-[1px]"
      >
        {/* Decorative corner crosshairs */}
        <span className="pointer-events-none absolute left-3 top-3 font-mono text-[10px] text-[var(--bento-text-muted)] opacity-45 select-none transition-colors duration-700">
          +
        </span>
        <span className="pointer-events-none absolute right-3 top-3 font-mono text-[10px] text-[var(--bento-text-muted)] opacity-45 select-none transition-colors duration-700">
          +
        </span>
        <span className="pointer-events-none absolute bottom-3 left-3 font-mono text-[10px] text-[var(--bento-text-muted)] opacity-45 select-none transition-colors duration-700">
          +
        </span>
        <span className="pointer-events-none absolute bottom-3 right-3 font-mono text-[10px] text-[var(--bento-text-muted)] opacity-45 select-none transition-colors duration-700">
          +
        </span>

        {/* Top row: animated pixel/geometric backdrop behind heading + arrow */}
        <div className="relative flex w-full items-start justify-between gap-4">
          <div className="relative">
            {/* Subtle animated pixel-grid shimmer behind "My Projects" */}
            <div className="pointer-events-none absolute -left-2 -top-2 grid grid-cols-6 gap-1.5 opacity-60">
              {Array.from({ length: 18 }).map((_, idx) => {
                const col = idx % 6;
                const row = Math.floor(idx / 6);
                const accent = PIXEL_ACCENT_CELLS.find(
                  (c) => c.x === col && c.y === row
                );
                return (
                  <span
                    key={idx}
                    style={
                      accent
                        ? {
                            animationDelay: accent.delay,
                            opacity: accent.opacity,
                          }
                        : { opacity: 0.08 }
                    }
                    className={`h-2.5 w-2.5 rounded-[2px] bg-[var(--bento-accent)] ${
                      accent ? "motion-safe:animate-pulse" : ""
                    }`}
                  />
                );
              })}
            </div>

            <h2 className="relative z-10 text-2xl font-bold tracking-tight text-[var(--bento-text)] transition-colors duration-700 sm:text-3xl">
              My Projects
            </h2>
          </div>

          <span className="relative z-10 flex h-8 w-8 shrink-0 items-center justify-center rounded-xl border border-[var(--bento-border-soft)] bg-[var(--bento-surface)] text-[var(--bento-text)] transition-colors duration-300">
            <svg
              className="h-4 w-4"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth={2}
              strokeLinecap="round"
              strokeLinejoin="round"
            >
              <path d="M7 17 17 7" />
              <path d="M7 7h10v10" />
            </svg>
          </span>
        </div>

        {/* Subtext */}
        <p className="relative z-10 mt-6 text-sm leading-relaxed text-[var(--bento-text-muted)] transition-colors duration-700">
          Come check out what I&apos;ve built.
        </p>
      </div>

      <UnderConstructionOverlay sectionName="My Projects" />
    </div>
  );
}
