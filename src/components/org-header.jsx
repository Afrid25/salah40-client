import { ORGANIZATION, PARENT_ORGANIZATION } from "@/lib/organization";

/** Who runs the campaign, on every signed-in page. Compact, and it scrolls away: only the bar under it is sticky. */
export function OrgHeader() {
  return (
    <div className="border-b bg-[#0b1b3a] pt-[env(safe-area-inset-top)] text-white" lang="bn">
      <p className="edges mx-auto flex w-full max-w-6xl flex-col items-center py-1 text-center leading-snug">
        <span className="text-sm font-bold">{ORGANIZATION}</span>
        <span className="text-caption text-accent">{PARENT_ORGANIZATION}</span>
      </p>
    </div>
  );
}
