import { Reveal, Section, SectionHeading } from "@/components/ui/primitives";
import {
  founder,
  founderSummary,
  team,
  ventureCapabilities,
  type TeamMember,
} from "@/data/team";

function initials(name: string) {
  return name
    .split(" ")
    .filter(Boolean)
    .slice(0, 2)
    .map((w) => w[0])
    .join("")
    .toUpperCase();
}

function Portrait({ member, className }: { member: TeamMember; className?: string }) {
  return (
    <div className={`team-portrait relative aspect-[3/4] w-full overflow-hidden border border-border ${className ?? ""}`}>
      {member.photo ? (
        <img
          src={member.photo}
          alt={`${member.name}, ${member.role}`}
          loading="lazy"
          className="h-full w-full object-cover object-top grayscale transition-transform duration-700 hover:scale-[1.03]"
        />
      ) : (
        <div className="flex h-full w-full items-center justify-center bg-muted/20">
          <span className="display-xl text-4xl text-subtle md:text-5xl">{initials(member.name)}</span>
        </div>
      )}
    </div>
  );
}

export function TeamSection() {
  return (
    <Section id="team">
      <SectionHeading
        index="11 — The team"
        title="The Leadership Behind The Venture Studio."
        lede="Nizek Venture Studio is led by operators who build companies, not by an organisational chart. Leadership sets the direction; a shared capability set is applied to every venture in the portfolio."
      />

      {/* Venture Studio Team — one consistent card for every member */}
      <Reveal delay={80}>
        <div>
          <div className="label-xs mb-8">Venture Studio Team</div>
          <div className="grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
            {[{ ...founder, bio: founderSummary }, ...team].map((member, i) => (
              <div key={member.name} className="flex h-full flex-col bg-background p-5 md:p-6">
                <Portrait member={member} />
                <div className="num mt-5 text-[11px] text-subtle">
                  {String(i + 1).padStart(2, "0")}
                </div>
                <h3 className="display-xl mt-2 text-xl leading-tight">{member.name}</h3>
                <div className="mt-1 text-xs text-muted-foreground">{member.role}</div>
                {member.responsibility && (
                  <div className="label-xs mt-4 border-t border-border pt-4 text-subtle">
                    {member.responsibility}
                  </div>
                )}
                {member.bio && (
                  <p className="mt-3 text-xs leading-relaxed text-muted-foreground">{member.bio}</p>
                )}
              </div>
            ))}
          </div>
        </div>
      </Reveal>

      {/* Part 3 — Shared venture studio capabilities */}
      <Reveal delay={180}>
        <div className="mt-24">
          <div className="label-xs mb-8">Shared Venture Studio Capabilities</div>
          <h3 className="display-xl max-w-3xl text-3xl leading-[1.15] md:text-5xl">
            Every Venture Receives
          </h3>
          <div className="mt-10 grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3 lg:grid-cols-4">
            {ventureCapabilities.map((c, i) => (
              <div key={c} className="bg-background px-6 py-8">
                <div className="num text-[11px] text-subtle">{String(i + 1).padStart(2, "0")}</div>
                <div className="mt-3 text-sm text-foreground">{c}</div>
              </div>
            ))}
            <div className="bg-background px-6 py-8">
              <p className="text-sm leading-relaxed text-muted-foreground">
                Applied by the same studio team to every company in the portfolio.
              </p>
            </div>
          </div>
        </div>
      </Reveal>

      {/* Investor message */}
      <Reveal delay={200}>
        <div className="mt-24 border border-border p-10 md:p-20">
          <p className="display-xl max-w-4xl text-2xl leading-[1.2] md:text-4xl">
            A venture studio is defined by its ability to repeatedly build companies—not by the
            number of people on its organisational chart.
          </p>
        </div>
      </Reveal>

      {/* Closing */}
      <Reveal delay={220}>
        <div className="mt-px border border-border border-t-0 p-10 md:p-20">
          <p className="display-xl max-w-4xl text-2xl leading-[1.2] md:text-4xl">
            The same leadership team, systems and operating experience are applied across every
            company inside the portfolio.
          </p>
        </div>
      </Reveal>
    </Section>
  );
}
