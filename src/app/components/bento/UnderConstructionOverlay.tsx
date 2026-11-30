"use client";

interface UnderConstructionOverlayProps {
  /** Accessible section name announced alongside the status label. */
  sectionName?: string;
  /** Visible status badge text. */
  label?: string;
}

export default function UnderConstructionOverlay({
  sectionName,
  label = "Under Construction",
}: UnderConstructionOverlayProps) {
  return (
    <div
      role="status"
      aria-label={sectionName ? `${sectionName} — ${label}` : label}
      className="pointer-events-auto absolute inset-0 z-20 flex select-none items-center justify-center overflow-hidden rounded-[inherit] p-4"
    >
      {/* Subtle frosted veil tinted with the active bento card surface */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 backdrop-blur-[2.5px] transition-colors duration-700"
        style={{
          backgroundColor:
            "color-mix(in srgb, var(--bento-card-bg) 48%, transparent)",
        }}
      />

      {/* Faint diagonal caution-tape wash harmonizing with ConstructionLanyard */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg, rgba(250, 204, 21, 0.09) 0px, rgba(250, 204, 21, 0.09) 12px, rgba(20, 20, 23, 0.045) 12px, rgba(20, 20, 23, 0.045) 24px)",
        }}
      />

      {/* Slim top hazard-stripe trim echoing the hanging construction lanyard */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-[5px] border-b border-[#141417]/20 opacity-85"
        style={{
          backgroundImage:
            "repeating-linear-gradient(-45deg, #FACC15 0px, #FACC15 8px, #141417 8px, #141417 16px)",
        }}
      />

      {/* High-contrast Under Construction pill */}
      <div className="relative z-10 inline-flex items-center gap-2.5 rounded-full border border-[#FACC15]/75 bg-[#141417]/95 px-4 py-2 text-[#FAFAFA] shadow-[0_10px_24px_-6px_rgba(20,20,23,0.38),0_2px_6px_-1px_rgba(20,20,23,0.22)]">
        <svg
          aria-hidden="true"
          viewBox="0 0 24 24"
          className="h-4 w-4 shrink-0"
          fill="none"
        >
          <path
            d="M10.29 3.86 1.82 18a2 2 0 0 0 1.71 3h16.94a2 2 0 0 0 1.71-3L13.71 3.86a2 2 0 0 0-3.42 0Z"
            fill="#FACC15"
          />
          <rect x="11" y="9" width="2" height="5.5" rx="1" fill="#141417" />
          <circle cx="12" cy="17.2" r="1.15" fill="#141417" />
        </svg>

        <span className="text-xs font-semibold tracking-wide text-[#FAFAFA] sm:text-[13px]">
          {label}
        </span>
      </div>
    </div>
  );
}
