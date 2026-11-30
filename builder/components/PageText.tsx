import { hero } from "@/content/feed";

// The homepage's opening copy laid over the preview, at the site's own sizes
// and in its typeface, so a scene can be judged for legibility the way it
// will be read. Sizes are in site pixels, scaled to the preview: the frame
// stands for a 1440px-wide desktop or a 390px-wide phone.
export function PageText({ phone }: { phone: boolean }) {
  const lead = hero.title.match(/^\[([^\]]+)\]\s*(.*)$/);
  return (
    <div
      aria-hidden
      className="pointer-events-none absolute inset-0 flex flex-col items-center justify-center gap-[calc(var(--u)*16)] px-[calc(var(--u)*16)] text-center"
      style={{ ["--u" as string]: phone ? "calc(100cqw / 390)" : "calc(100cqw / 1440)", fontFamily: "Allo, system-ui, sans-serif" }}
    >
      <span className="text-[calc(var(--u)*13)] leading-[calc(var(--u)*18)] tracking-[0.04em] text-[#85887a]">{hero.label}</span>
      <h2
        className="m-0 max-w-[16em] font-[520] tracking-[-0.028em] text-balance text-[#85887a]"
        style={{ fontSize: `calc(var(--u) * ${phone ? 32 : 56})`, lineHeight: 1.04 }}
      >
        {lead ? (
          <>
            <span className="text-[#23261a]">{lead[1]}</span> {lead[2]}
          </>
        ) : (
          hero.title
        )}
      </h2>
      <p className="m-0 max-w-[52ch] text-[calc(var(--u)*17)] leading-[calc(var(--u)*26)] text-pretty text-[#55584a]">{hero.text}</p>
      <div className="mt-[calc(var(--u)*16)] flex gap-[calc(var(--u)*8)]">
        <span className="rounded-full bg-[#23261a] px-[calc(var(--u)*16)] text-[calc(var(--u)*15)] leading-[calc(var(--u)*40)] text-[#f2f1ec]">
          {hero.cta}
        </span>
        <span className="rounded-full border border-[#23261a]/15 px-[calc(var(--u)*16)] text-[calc(var(--u)*15)] leading-[calc(var(--u)*38)] text-[#23261a]">
          {hero.more}
        </span>
      </div>
    </div>
  );
}
