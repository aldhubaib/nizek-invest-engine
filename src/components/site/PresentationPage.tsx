import { useCallback, useMemo, useState } from "react";

import beebBeebLogo from "@/assets/beeb-beeb-logo.svg.asset.json";
import dropsLogo from "@/assets/drops-logo.svg.asset.json";
import naturelandLogo from "@/assets/natureland-logo.svg.asset.json";
import oncostLogo from "@/assets/oncost-logo.svg.asset.json";
import taaalLogo from "@/assets/taaal-logo.svg.asset.json";
import temoorLogo from "@/assets/temoor-logo.svg.asset.json";
import { trackInvestorEvent } from "@/hooks/useEngagement";
import { AnimatedNumber } from "@/components/model/AnimatedNumber";
import { ValueField } from "@/components/model/ValueField";
import { EquitySection } from "@/components/site/EquitySection";
import { TeamSection } from "@/components/site/TeamSection";
import { Reveal, Section, SectionHeading } from "@/components/ui/primitives";
import { ReserveSection } from "@/components/site/ReserveSection";
import { PresentationPdfButton } from "@/components/site/PresentationPdfButton";
import { multiple, number as fmtNumber } from "@/model/format";
import {
  AVAILABLE_SEATS,
  RESERVED_SEATS,
  SEAT_QUARTERLY_COMMITMENT,
  SEAT_OWNERSHIP,
  TOTAL_SEATS,
  PLANNED_STARTUPS,
  cohortExitControls,
  defaultInvestmentInputs,
  investmentControls,
  investmentGroups,
  investorPosition,

  projectInvestment,
  type InvestmentControlMeta,
  type InvestmentInputs,
  type NumericInvestmentKey,
} from "@/model/investment";
import { kd } from "@/model/studio";

// Cohort-by-cohort breakdown is temporarily hidden — flip to true to bring it back.
const SHOW_COHORT_BREAKDOWN = false;

export function PresentationPage() {
  return <PlatformPageBody />;
}

function FlowStack({ steps }: { steps: string[] }) {
  return (
    <div className="flex flex-col items-start">
      {steps.map((s, i) => (
        <Reveal key={s} delay={i * 60} className="w-full">
          <div className="flex w-full items-center gap-6 border-b border-border py-5">
            <span className="num w-10 text-xs text-subtle">{String(i + 1).padStart(2, "0")}</span>
            <span className="display-xl text-2xl md:text-4xl">{s}</span>
          </div>
        </Reveal>
      ))}
    </div>
  );
}

function StudioControl({
  meta,
  value,
  onChange,
  onReset,
  base,
}: {
  meta: InvestmentControlMeta;
  value: number;
  base: number;
  onChange: (k: NumericInvestmentKey, v: number) => void;
  onReset: (k: NumericInvestmentKey) => void;
}) {
  const fmt = (raw: number) => {
    const v = Number.isFinite(raw) ? raw : 0;
    return meta.unit === "kd"
      ? kd(v)
      : meta.unit === "percent"
        ? `${Number.isInteger(v) ? v : v.toFixed(2).replace(/0$/, "")}%`
        : meta.unit === "years"
          ? `${Math.round(v)} yrs`
          : fmtNumber(v);
  };
  return (
    <div className="border-b border-border py-5">
      <div className="flex items-baseline justify-between gap-4">
        <label htmlFor={`studio-${meta.key}`} className="text-sm text-muted-foreground">
          {meta.label}
        </label>
        <ValueField
          label={meta.label}
          display={fmt(value)}
          value={value}
          min={meta.min}
          max={meta.max}
          onCommit={(v) => onChange(meta.key, v)}
        />
      </div>
      <input
        id={`studio-${meta.key}`}
        type="range"
        min={meta.min}
        max={meta.max}
        step={meta.step}
        value={value}
        onChange={(e) => onChange(meta.key, Number(e.target.value))}
        className="mt-4"
        aria-label={meta.label}
      />
      <div className="mt-2 flex items-start justify-between gap-4">
        <span className="text-[11px] leading-relaxed text-subtle">{meta.help}</span>
        {Math.abs(value - base) > 1e-9 && (
          <button
            type="button"
            onClick={() => onReset(meta.key)}
            className="label-xs shrink-0 transition-colors hover:text-foreground"
          >
            Reset
          </button>
        )}
      </div>
    </div>
  );
}

function PlatformPageBody() {
  const [inputs, setInputs] = useState<InvestmentInputs>(defaultInvestmentInputs);
  const [panelOpen, setPanelOpen] = useState(false);
  const result = useMemo(() => projectInvestment(inputs), [inputs]);
  const maxCohort = useMemo(
    () => Math.max(...result.cohorts.map((c) => c.portfolioValue), 1),
    [result],
  );

  const set = useCallback((k: NumericInvestmentKey, v: number) => {
    setInputs((p) => ({ ...p, [k]: v }));
    trackInvestorEvent("assumption_changed", { key: k, value: v });
  }, []);
  const reset = useCallback(
    (k: NumericInvestmentKey) => setInputs((p) => ({ ...p, [k]: defaultInvestmentInputs[k] })),
    [],
  );

  const setCohortExit = useCallback(
    (i: number, k: number, v: number) =>
      setInputs((p) => ({
        ...p,
        exitValuesByYear: (p.exitValuesByYear ?? []).map((row, idx) => {
          if (idx !== i) return row;
          const next = [...row];
          while (next.length <= k) next.push(next[next.length - 1] ?? 0);
          next[k] = v;
          return next;
        }),
      })),
    [],
  );

  const setCohortSuccess = useCallback(
    (i: number, v: number) =>
      setInputs((p) => ({
        ...p,
        successesByYear: (p.successesByYear ?? []).map((g, idx) => (idx === i ? v : g)),
        exitValuesByYear: (p.exitValuesByYear ?? []).map((row, idx) => {
          if (idx !== i) return row;
          const next = row.slice(0, Math.max(0, v));
          while (next.length < v) next.push(next[next.length - 1] ?? row[0] ?? 0);
          return next;
        }),
      })),
    [],
  );

  return (
    <div className="investor-presentation">
      {/* 01 — Hero */}
      <section className="px-6 pb-24 pt-24 md:px-12 md:pb-32 md:pt-40">
        <div className="mx-auto w-full max-w-[1400px]">
          <Reveal>
            <div className="flex flex-wrap items-center justify-between gap-4">
              <div className="label-xs">NIZEK · Venture creation platform · GCC</div>
              <PresentationPdfButton />
            </div>
          </Reveal>
          <Reveal delay={80}>
            <h1 className="display-xl mt-10 text-5xl md:text-8xl">
              We Don't Invest in Startups.
              <br />
              We Build Them.
            </h1>
          </Reveal>
          <Reveal delay={160}>
            <p className="mt-12 max-w-2xl text-base leading-relaxed text-muted-foreground md:text-lg">
              Nizek creates technology companies from the ground up — the idea, the founder, the
              product and the team — and turns that capability into a repeatable venture engine for
              the GCC. We build one startup each quarter — 20 startups over five years.
            </p>
          </Reveal>
          <Reveal delay={240}>
            <a
              href="#model"
              className="group mt-14 inline-flex items-baseline gap-6 border-b border-border-strong pb-3 text-2xl transition-colors hover:border-foreground md:text-3xl"
            >
              <span className="display-xl">Explore the Investment</span>
              <span className="label-xs transition-transform group-hover:translate-x-1">→</span>
            </a>
          </Reveal>
        </div>
      </section>

      {/* 02 — Why Nizek + proof */}
      <Section id="why" invert>
        <SectionHeading
          index="02 — Why Nizek"
          title="Built to Build. Since 2009."
          lede="Nizek has spent more than seventeen years building technology products, teams and companies across the GCC. The venture studio is not a new capability we are trying to create — it is an operating system built from infrastructure, people and experience that already exist."
        />

        <div className="grid grid-cols-2 gap-px border border-border bg-border md:grid-cols-4">
          {[
            { value: 2009, label: "Founded", suffix: "" },
            { value: 17, label: "Years operating", suffix: "+" },
            { value: 120, label: "Products shipped", suffix: "+" },
          ].map((m, i) => (
            <Reveal key={m.label} delay={i * 80}>
              <div className="flex h-full flex-col justify-between bg-background p-8 md:p-10">
                <div className="num text-xs text-subtle">{String(i + 1).padStart(2, "0")}</div>
                <div className="display-xl mt-10 text-5xl tabular-nums md:text-7xl">
                  <AnimatedNumber value={m.value} format={(v) => String(Math.round(v))} />
                  {m.suffix}
                </div>
                <div className="label-xs mt-6 text-muted-foreground">{m.label}</div>
              </div>
            </Reveal>
          ))}
          <Reveal delay={240}>
            <div className="flex h-full flex-col justify-between bg-background p-8 md:p-10">
              <div className="num text-xs text-subtle">04</div>
              <div className="display-xl mt-10 text-5xl md:text-7xl">GCC</div>
              <div className="label-xs mt-6 text-muted-foreground">Regional experience</div>
            </div>
          </Reveal>
        </div>

        <div className="mt-24">
          <div className="label-xs">Products shipped</div>
          <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">
            Through our CTO-as-a-service offering, we provide technology leadership and have shipped these products for our clients.
          </p>
          <div className="mt-10 grid grid-cols-2 gap-px border border-border bg-border md:grid-cols-3 lg:grid-cols-6">
            {[
              { name: "Beeb Beeb", logo: beebBeebLogo.url },
              { name: "Drops", logo: dropsLogo.url },
              { name: "Natureland", logo: naturelandLogo.url },
              { name: "OnCost", logo: oncostLogo.url },
              { name: "Taaal", logo: taaalLogo.url },
              { name: "Temoor", logo: temoorLogo.url },
            ].map((product, i) => (
              <Reveal key={product.name} delay={i * 60}>
                <div className="flex h-full min-h-44 items-center justify-center bg-background p-6">
                  <img
                    src={product.logo}
                    alt={product.name}
                    className="h-28 w-28 object-contain"
                  />
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Track record */}
        <div className="mt-24">
          <div className="label-xs">Success stories</div>
          <p className="mt-8 max-w-3xl text-base leading-relaxed text-muted-foreground">
            Dabdoob and Provin demonstrate Nizek’s experience building, scaling and supporting companies.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2">
            <Reveal>
              <div className="flex h-full flex-col justify-between bg-foreground p-8 text-background md:p-10">
                <div className="label-xs opacity-60">Success story</div>
                <div className="display-xl mt-10 text-4xl md:text-5xl">Dabdoob</div>
                <p className="mt-6 text-sm leading-relaxed opacity-70">
                  Built with Nizek from its early stages and successfully scaled into one of the
                  GCC&apos;s leading e-commerce companies.
                </p>
                <div className="mt-8">
                  <div className="label-xs opacity-60">Acquired</div>
                  <p className="mt-3 text-sm leading-relaxed">
                    Acquired for approximately KD 30 million.
                  </p>
                </div>
              </div>
            </Reveal>
            {[
              {
                name: "Provin",
                eyebrow: "Success story",
                desc: "Built inside the Nizek Venture Studio before transitioning to its own dedicated engineering team under Nizek's continued technical leadership.",
                milestoneLabel: "Series A",
                milestone: "Successfully completed its Series A funding round.",
              },
            ].map((c, i) => (
              <Reveal key={c.name} delay={(i + 1) * 120}>
                <div className="flex h-full flex-col justify-between bg-background p-8 md:p-10">
                  <div className="label-xs text-subtle">{c.eyebrow}</div>
                  <div className="display-xl mt-10 text-4xl md:text-5xl">{c.name}</div>
                  <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{c.desc}</p>
                  <div className="mt-8">
                    <div className="label-xs">{c.milestoneLabel}</div>
                    <p className="mt-3 text-sm leading-relaxed text-foreground">{c.milestone}</p>
                  </div>
                </div>
              </Reveal>
            ))}

          </div>

          <div className="mt-16">
            <div className="label-xs">Previous cohort</div>
            <p className="mt-6 max-w-3xl text-base leading-relaxed text-muted-foreground">
              Before bringing our venture-building model to market, we tested it through our own cohort of companies. The previous cohort below reflects that experience.
            </p>
            <Reveal>
              <div className="mt-10 border border-border p-8 md:p-10">
                <div className="label-xs text-subtle">Portfolio overview</div>
                <dl className="mt-8 grid grid-cols-2 gap-x-6 gap-y-10 sm:grid-cols-3 lg:grid-cols-5">
                  {[
                    { value: "12", label: "Total Ventures" },
                    { value: "2", label: "Seed Round" },
                    { value: "6", label: "Launched" },
                    { value: "1", label: "Launching Soon" },
                    { value: "3", label: "In Progress" },
                  ].map((stat) => (
                    <div key={stat.label} className="flex flex-col-reverse">
                      <dt className="mt-3 text-sm text-muted-foreground">{stat.label}</dt>
                      <dd className="display-xl text-5xl md:text-6xl">{stat.value}</dd>
                    </div>
                  ))}
                </dl>
              </div>
            </Reveal>
            <div className="mt-10 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {[
              {
                name: "Ad Space",
                sector: "Advertising Technology",
                status: "Seed Round",
                desc: "An AI-powered digital advertising platform connecting advertisers with out-of-home media networks, simplifying campaign planning, execution and regional distribution.",
                markets: "🇰🇼 Kuwait · 🇶🇦 Qatar",
                expansion: "🇦🇪 UAE",
              },
              {
                name: "Hazawy",
                sector: "Digital Publishing",
                status: "Seed Round",
                desc: "A personalized children's publishing platform combining customized storytelling, illustrations and on-demand production to deliver unique reading experiences at scale.",
                markets: "GCC",
                expansion: "—",
              },
              {
                name: "Gear",
                sector: "Mobility & Transportation",
                status: "Launched",
                desc: "A premium car rental platform connecting customers with luxury vehicles across the GCC, delivering a seamless digital rental experience.",
                markets: "🇰🇼 Kuwait · 🇦🇪 UAE",
                expansion: "—",
              },
              {
                name: "Gala",
                sector: "Event Technology",
                status: "Launched",
                desc: "A digital event management platform streamlining ticketing, access control and attendee management for event organizers.",
                markets: "🇰🇼 Kuwait · 🇶🇦 Qatar",
                expansion: "—",
              },
              {
                name: "Sand",
                sector: "Mobility & Transportation",
                status: "Launched",
                desc: "A specialized transportation platform providing accessible, on-demand mobility services for people with disabilities and individuals with mobility needs.",
                markets: "🇰🇼 Kuwait",
                expansion: "—",
              },
              {
                name: "Amad",
                sector: "Beauty & Personal Care",
                status: "Launched",
                desc: "A specialized digital marketplace connecting consumers with skincare products and brands, delivering a focused and convenient shopping experience.",
                markets: "🇰🇼 Kuwait",
                expansion: "🇶🇦 Qatar · 🇦🇪 UAE",
              },
              {
                name: "Baqah",
                sector: "E-commerce",
                status: "Launched",
                desc: "A digital flower marketplace connecting wholesale suppliers, retailers and consumers, streamlining procurement and distribution across the floral industry.",
                markets: "🇰🇼 Kuwait",
                expansion: "🇶🇦 Qatar",
              },
              {
                name: "Tamam",
                sector: "Automotive Technology",
                status: "Launched",
                desc: "A vehicle maintenance platform designed for commercial fleets, helping logistics and delivery companies reduce operational downtime and simplify maintenance management.",
                markets: "🇰🇼 Kuwait",
                expansion: "🇸🇦 Saudi Arabia",
              },
              {
                name: "AiHub",
                sector: "Artificial Intelligence",
                status: "Launching Soon",
                desc: "An AI-powered creative marketplace connecting businesses with AI content creators, enabling scalable and cost-efficient video production.",
                markets: "To confirm",
                expansion: "—",
              },
              {
                name: "Hesah",
                sector: "Financial Technology",
                status: "In Progress",
                desc: "A real estate tokenization brokerage platform designed to democratize property investment through fractional ownership and digital asset trading.",
                markets: "🇦🇪 UAE (Dubai)",
                expansion: "—",
              },
              {
                name: "Sawa",
                sector: "Retail Technology",
                status: "In Progress",
                desc: "An AI-powered shopping intelligence platform helping consumers discover products, compare alternatives and make more informed purchasing decisions.",
                markets: "To confirm",
                expansion: "—",
              },
              {
                name: "Hopo",
                sector: "Media & Entertainment",
                status: "In Progress",
                desc: "A dedicated digital streaming platform for children's entertainment, designed to deliver age-appropriate content through a specialized viewing experience.",
                markets: "GCC",
                expansion: "—",
              },
              ].map((c, i) => (
                <Reveal key={c.name} delay={(i % 2) * 120}>
                  <div className="flex h-full flex-col justify-between bg-background p-8 md:p-10">
                    <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4">
                      <span className="label-xs min-w-0 text-subtle">{c.sector}</span>
                      <span className="label-xs border border-foreground bg-foreground px-2 py-1 text-background">{c.status}</span>
                    </div>
                    <div className="display-xl mt-10 text-4xl md:text-5xl">{c.name}</div>
                    <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{c.desc}</p>
                      <div className="mt-8 grid grid-cols-2 gap-4 border-t border-border pt-6">
                        <div className="min-w-0">
                          <p className="text-sm text-subtle">Operating markets</p>
                          <p className="mt-3 text-sm leading-relaxed">{c.markets}</p>
                        </div>
                        <div className="min-w-0">
                          <p className="text-sm text-subtle">Upcoming expansion</p>
                          <p className="mt-3 text-sm leading-relaxed">{c.expansion}</p>
                        </div>
                      </div>
                  </div>
                </Reveal>
              ))}
            </div>
          </div>

          <Reveal>
            <div className="mt-px border border-border bg-background p-8 md:p-10">
              <div className="label-xs text-subtle">Sector diversification</div>
              <p className="mt-6 max-w-4xl text-xl leading-snug md:text-2xl">
                Our previous cohort is diversified across 11 sectors, with 12 ventures serving different industries and customer needs.
              </p>
              <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">
                This breadth demonstrates our venture-building experience across multiple sectors, rather than a focus on a single industry.
              </p>
              <dl className="mt-8 grid grid-cols-1 gap-x-8 gap-y-4 sm:grid-cols-2 lg:grid-cols-3">
                {[
                  { sector: "Advertising Technology", count: 1 },
                  { sector: "Digital Publishing", count: 1 },
                  { sector: "Financial Technology", count: 1 },
                  { sector: "Artificial Intelligence", count: 1 },
                  { sector: "Retail Technology", count: 1 },
                  { sector: "Mobility & Transportation", count: 2 },
                  { sector: "Event Technology", count: 1 },
                  { sector: "Beauty & Personal Care", count: 1 },
                  { sector: "E-commerce", count: 1 },
                  { sector: "Automotive Technology", count: 1 },
                  { sector: "Media & Entertainment", count: 1 },
                ].map((item) => (
                  <div key={item.sector} className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-4 border-t border-border pt-4">
                    <dt className="text-sm text-muted-foreground">{item.sector}</dt>
                    <dd className="text-sm">{item.count} {item.count === 1 ? "venture" : "ventures"}</dd>
                  </div>
                ))}
              </dl>
            </div>
          </Reveal>
        </div>


        {/* The infrastructure already exists */}
        <div className="mt-24">
          <div className="label-xs">The infrastructure already exists</div>
          <p className="mt-8 max-w-3xl text-base leading-relaxed text-muted-foreground">
            An investor is not funding Nizek to first assemble a venture studio. The teams,
            disciplines and operating routines required to create companies are already in place and
            already in use.
          </p>
          <div className="mt-10 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {[
              ["Product Strategy", "What gets built, in what order, and why."],
              ["Engineering", "Internal teams that build and ship the product."],
              ["Product Design", "Interfaces customers can actually use."],
              ["Technical Leadership", "Architecture decisions that hold up as the company scales."],
              ["Market Validation", "Assumptions tested early to reduce wasted time and capital."],
              ["Business Model Design", "Pricing, revenue model and long-term sustainability."],
              ["Founder Selection", "Entrepreneurs evaluated and qualified before a company is built."],
              ["Fundraising Readiness", "Structure, metrics and documentation for future rounds."],
            ].map(([t, d], i) => (
              <Reveal key={t} delay={i * 60}>
                <div className="h-full bg-background px-6 py-8">
                  <div className="num text-xs text-subtle">{String(i + 1).padStart(2, "0")}</div>
                  <div className="mt-5 text-base text-foreground">{t}</div>
                  <p className="mt-3 text-sm leading-relaxed text-muted-foreground">{d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        {/* Key investor message */}
        <Reveal>
          <div className="mt-24 border-t border-border-strong pt-12">
            <p className="display-xl max-w-4xl text-2xl leading-snug md:text-4xl">
              The capital is not being used to discover whether Nizek can build companies. It is
              being used to apply an existing capability across a larger portfolio.
            </p>
          </div>
        </Reveal>


      </Section>

      {/* 03 — Founder pipeline */}
      <Section id="founders">
        <SectionHeading
          index="03 — Founder pipeline"
          title="We Don't Find Founders. We Qualify Them."
          lede="One of the hardest problems in venture investing is not capital. It is finding people who can execute."
        />

        <div className="grid grid-cols-1 gap-px border border-border bg-border md:grid-cols-2">
          <div className="bg-background p-10">
            <div className="label-xs">The problem</div>
            <p className="mt-8 text-lg leading-relaxed text-subtle">
              Most investors meet an entrepreneur a handful of times and must decide. Execution is
              discovered after the money is gone.
            </p>
          </div>
          <div className="bg-background p-10">
            <div className="label-xs text-foreground">Our solution</div>
            <p className="mt-8 text-lg leading-relaxed text-foreground">
              Every founder enters the Nizek Founder Residency first — roughly three months building
              inside a live startup. Only those who prove themselves are offered investment.
            </p>
          </div>
        </div>

        <div className="mt-24">
          <div className="label-xs">The process</div>
          <div className="mt-10 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 md:grid-cols-3">
            {[
              { t: "Applications", d: "Open, continuous inbound from the region's operators." },
              { t: "3-Month Founder Residency", d: "Building inside a live Nizek startup." },
              { t: "Performance Evaluation", d: "Judged on real output, not a pitch deck." },
              { t: "Founder Approved", d: "Both sides decide to build a company together." },
              { t: "Investment", d: "Capital, equity and platform are committed." },
              { t: "Startup Launch", d: "The company enters the annual cohort." },
            ].map((s, i) => (
              <Reveal key={s.t} delay={i * 90}>
                <div className="flex h-full flex-col justify-between bg-background p-8">
                  <div>
                    <span className="num text-xs text-subtle">{String(i + 1).padStart(2, "0")}</span>
                    <div className="display-xl mt-6 text-2xl leading-tight md:text-3xl">{s.t}</div>
                  </div>
                  <p className="mt-8 text-sm leading-relaxed text-subtle">{s.d}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <div className="mt-24">
          <div className="label-xs">What the residency measures</div>
          <div className="mt-8 grid grid-cols-1 gap-x-12 sm:grid-cols-2 lg:grid-cols-4">
            {[
              "Execution",
              "Leadership",
              "Commitment",
              "Problem solving",
              "Product thinking",
              "Communication",
              "Work under pressure",
              "Cultural fit",
            ].map((t, i) => (
              <Reveal key={t} delay={i * 50}>
                <div className="border-b border-border py-5 text-lg text-foreground">{t}</div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal>
          <div className="mt-24 border-t border-border-strong pt-12">
            <p className="display-xl max-w-5xl text-3xl leading-tight md:text-6xl">
              Traditional venture capital invests first and evaluates execution later. Nizek
              evaluates execution first and invests later.
            </p>
          </div>
        </Reveal>
      </Section>

      {/* 04 — Venture building model */}
      <Section id="how-we-build" invert>
        <SectionHeading
          index="04 — Venture building model"
          title="From Idea To Scalable Company."
          lede="Nizek works beside the entrepreneur from problem discovery through product, validation and launch. As the company grows, shared venture-studio resources transition into a dedicated engineering team while Nizek remains the long-term technology and CTO partner."
        />

        <div className="grid grid-cols-1 gap-16 lg:grid-cols-[1fr_1fr] lg:gap-24">
          <FlowStack
            steps={[
              "Problem",
              "Validation",
              "Product Strategy",
              "Build",
              "Launch",
              "Market Validation",
              "Dedicated Engineering Team",
              "Ongoing Nizek CTO Leadership",
              "Scale",
            ]}
          />

          <div className="flex flex-col gap-10">
            <Reveal>
              <div className="border border-border p-8 md:p-10">
                <div className="label-xs">01 — Build together</div>
                <p className="mt-6 text-base leading-relaxed text-muted-foreground">
                  During the first year, the entrepreneur works directly with Nizek&apos;s
                  venture-studio team to understand the problem, validate the opportunity, shape the
                  product and launch the company.
                </p>
                <div className="mt-8 grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-4">
                  {[
                    "Problem validation",
                    "Product strategy",
                    "Product design",
                    "Technology",
                    "Market validation",
                    "Business model",
                    "Launch",
                    "Venture experience",
                  ].map((t) => (
                    <div key={t} className="bg-background px-4 py-5 text-sm text-foreground">
                      {t}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
            <Reveal delay={100}>
              <div className="border border-border p-8 md:p-10">
                <div className="label-xs">02 — Dedicated capacity</div>
                <p className="mt-6 text-base leading-relaxed text-muted-foreground">
                  Once the company requires permanent engineering capacity, Nizek hires a dedicated
                  team that works exclusively on that startup.
                </p>
                <div className="mt-8 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-3">
                  <div className="bg-background px-5 py-6">
                    <div className="label-xs text-subtle">Cost basis</div>
                    <div className="mt-3 text-base text-foreground">Engineering team cost</div>
                  </div>
                  <div className="flex items-center justify-center bg-background px-5 py-6">
                    <span className="display-xl text-3xl">+</span>
                  </div>
                  <div className="bg-background px-5 py-6">
                    <div className="label-xs text-subtle">Nizek</div>
                    <div className="mt-3 text-base text-foreground">15% management margin</div>
                  </div>
                </div>
              </div>
            </Reveal>
            <Reveal delay={200}>
              <div className="border border-border p-8 md:p-10">
                <div className="label-xs">03 — Continuous leadership</div>
                <p className="mt-6 text-base leading-relaxed text-muted-foreground">
                  Nizek continues as the long-term CTO and technology partner, supervising
                  architecture, technical decisions, engineering quality and product technology
                  strategy.
                </p>
                <div className="mt-8 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2">
                  {[
                    "CTO leadership",
                    "Technical strategy",
                    "Architecture",
                    "Engineering standards",
                    "Technical supervision",
                    "Product & technology direction",
                  ].map((t) => (
                    <div key={t} className="bg-background px-5 py-5 text-sm text-foreground">
                      {t}
                    </div>
                  ))}
                </div>
              </div>
            </Reveal>
          </div>
        </div>

        <div className="mt-24">
          <div className="label-xs">Why this matters</div>
          <div className="mt-10 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-4">
            {[
              [
                "Venture experience",
                "The entrepreneur does not build the company alone. Nizek brings years of product, technology and company-building knowledge into the earliest decisions.",
              ],
              [
                "Dedicated execution",
                "Successful companies graduate from shared studio capacity into engineering resources dedicated exclusively to them.",
              ],
              [
                "Continuous CTO leadership",
                "Founders continue benefiting from experienced technical leadership instead of having to manage engineering alone.",
              ],
              [
                "Scalable studio model",
                "Shared studio resources return to building new companies while mature ventures fund their own dedicated capacity.",
              ],
            ].map(([title, body], i) => (
              <Reveal key={title} delay={i * 100}>
                <div className="flex h-full flex-col bg-background p-8 md:p-10">
                  <div className="num text-xs text-subtle">{String(i + 1).padStart(2, "0")}</div>
                  <div className="label-xs mt-8 text-foreground">{title}</div>
                  <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{body}</p>
                </div>
              </Reveal>
            ))}
          </div>
        </div>

        <Reveal>
          <div className="mt-px border border-border-strong p-8 md:p-12">
            <p className="display-xl max-w-4xl text-2xl leading-snug md:text-4xl">
              We don&apos;t build software and hand it over. We build companies alongside
              entrepreneurs — and stay behind the technology as they scale.
            </p>
          </div>
        </Reveal>
      </Section>

      {/* 05 — Regional founder pipeline */}
      <Section id="regional">
        <SectionHeading
          index="05 — Regional sourcing"
          title="Source Broadly. Select Carefully."
          lede="Nizek sources entrepreneurs and opportunities from across the GCC, giving the venture studio access to a broader pool of founders and ideas. Every opportunity then goes through our structured qualification process before becoming part of the portfolio."
        />

        <Reveal>
          <div className="mb-16 grid grid-cols-1 gap-px border border-border bg-border md:grid-cols-5">
            {[
              ["Regional Sourcing", "01"],
              ["Founder Evaluation", "02"],
              ["Founder Residency", "03"],
              ["Investment Decision", "04"],
              ["Portfolio Company", "05"],
            ].map(([t, i]) => (
              <div key={i} className="h-full bg-background p-8">
                <div className="num text-xs text-subtle">{i}</div>
                <p className="display-xl mt-8 text-xl md:text-2xl">{t}</p>
              </div>
            ))}
          </div>
        </Reveal>



        <Reveal>
          <div className="border border-border p-6 md:p-10">
            <div className="label-xs">Regional sourcing network — Gulf Cooperation Council</div>
            <svg
              viewBox="0 0 760 470"
              className="mt-6 w-full text-foreground"
              fill="none"
              role="img"
              aria-label="Minimal map of the GCC showing Nizek's regional sourcing network across Kuwait, Saudi Arabia, Bahrain, Qatar, the UAE and Oman"

            >
              <path
                d="M196 74 L262 96 L300 78 L352 108 L398 96 L436 128 L470 132 L520 158 L566 160 L612 196 L648 258 L636 316 L594 356 L546 386 L488 404 L430 396 L372 366 L318 328 L262 300 L214 252 L182 190 Z"
                stroke="currentColor"
                strokeWidth="1"
                opacity="0.35"
              />
              <path
                d="M182 190 L214 252 L262 300 L318 328 L372 366"
                stroke="currentColor"
                strokeWidth="1"
                opacity="0.15"
              />

              {[
                "M232 132 C300 150 340 172 392 190",
                "M392 190 C420 186 430 190 448 200",
                "M448 200 C470 214 486 220 520 224",
                "M520 224 C566 232 596 262 616 296",
                "M232 132 C300 200 360 250 340 268",
                "M340 268 C420 268 500 246 520 224",
              ].map((d, i) => (
                <g key={d}>
                  <path d={d} stroke="currentColor" strokeWidth="0.75" opacity="0.18" />
                  <path
                    d={d}
                    stroke="currentColor"
                    strokeWidth="1"
                    className="map-flow"
                    opacity="0.75"
                    style={{ animationDelay: `${i * 0.7}s` }}
                  />
                </g>
              ))}

              {[
                { x: 232, y: 132, label: "Kuwait", anchor: "end" as const, dx: -14, dy: 4 },
                { x: 340, y: 268, label: "Saudi Arabia", anchor: "middle" as const, dx: 0, dy: 26 },
                { x: 392, y: 190, label: "Bahrain", anchor: "end" as const, dx: -14, dy: -8 },
                { x: 448, y: 200, label: "Qatar", anchor: "middle" as const, dx: 0, dy: 28 },
                {
                  x: 520,
                  y: 224,
                  label: "United Arab Emirates",
                  anchor: "start" as const,
                  dx: 14,
                  dy: -10,
                },
                { x: 616, y: 296, label: "Oman", anchor: "start" as const, dx: 14, dy: 6 },
              ].map((n, i) => (
                <g key={n.label}>
                  <circle
                    cx={n.x}
                    cy={n.y}
                    r="4"
                    fill="currentColor"
                    className="map-pulse"
                    style={{ animationDelay: `${i * 0.5}s` }}
                  />
                  <rect x={n.x - 3} y={n.y - 3} width="6" height="6" fill="currentColor" />
                  <text
                    x={n.x + n.dx}
                    y={n.y + n.dy}
                    textAnchor={n.anchor}
                    fill="currentColor"
                    opacity="0.7"
                    style={{
                      fontSize: "11px",
                      letterSpacing: "0.18em",
                      textTransform: "uppercase",
                    }}
                  >
                    {n.label}
                  </text>
                </g>
              ))}
            </svg>
            <div className="mt-6 flex flex-wrap gap-x-8 gap-y-2 border-t border-border pt-5">
              {["Kuwait", "Saudi Arabia", "UAE", "Qatar", "Bahrain", "Oman"].map((c) => (
                <span key={c} className="label-xs">
                  {c}
                </span>
              ))}
            </div>
            <p className="mt-5 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              The map represents where opportunities are sourced. It does not imply offices or
              operations in every country.
            </p>
          </div>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-px border border-border bg-border md:grid-cols-2 lg:grid-cols-4">
          {[
            {
              t: "Broader Opportunity Pool",
              b: "Regional sourcing provides access to a wider range of founders, industries and business opportunities than a single local ecosystem.",
            },
            {
              t: "Better Selection",
              b: "A larger sourcing network allows Nizek to remain highly selective rather than investing simply because opportunities are limited.",
            },
            {
              t: "Portfolio Diversification",
              b: "Ideas and founders originating from different GCC markets create a healthier and more diversified portfolio.",
            },
            {
              t: "Disciplined Qualification",
              b: "Every entrepreneur must complete Nizek's qualification process before becoming part of the venture studio.",
            },
          ].map((c, i) => (
            <Reveal key={c.t} delay={i * 100}>
              <div className="flex h-full flex-col bg-background p-8 md:p-10">
                <div className="num text-xs text-subtle">{String(i + 1).padStart(2, "0")}</div>
                <div className="display-xl mt-10 text-2xl md:text-3xl">{c.t}</div>
                <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{c.b}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <div className="mt-16 border border-border p-8 md:p-14">
            <div className="label-xs">Investment philosophy</div>
            <p className="display-xl mt-8 max-w-4xl text-2xl md:text-4xl">
              “The hardest asset to find is not capital. It is exceptional entrepreneurs.”
            </p>
            <p className="mt-8 max-w-3xl text-base leading-relaxed text-muted-foreground">
              Our regional sourcing network helps us discover more opportunities. Our qualification
              process determines which founders earn our partnership.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <div className="mt-16 max-w-3xl">
            <div className="label-xs">Why this matters</div>
            <p className="mt-6 text-base leading-relaxed text-muted-foreground">
              A regional sourcing network gives investors exposure to a far broader and more
              diversified set of founders than a venture studio limited to a single local market.
              Selectivity — not volume — determines which of those founders receive Nizek's capital,
              technology and time.
            </p>
            <p className="display-xl mt-10 text-2xl md:text-3xl">
              Our competitive advantage is not simply seeing more founders. It is combining regional
              sourcing with disciplined founder selection.
            </p>
          </div>
        </Reveal>


      </Section>

      {/* 06 — Equity model */}
      <EquitySection />

      {/* 07 — Fund structure */}
      <Section id="structure">
        <SectionHeading
          index="07 — Fund structure"
          title="One Fund. One Portfolio. One Ownership Structure."
          lede="Nizek Venture Studio Fund A is designed as a single investment vehicle that holds the equity positions created across the venture portfolio. As new companies are added, investor ownership remains consolidated through the same Fund structure."
        />

        <Reveal>
          <div className="border border-border p-8 md:p-12">
            <div className="label-xs">Structure</div>

            <div className="mt-10 grid grid-cols-2 gap-px border border-border bg-border sm:grid-cols-3">
              {["Investor A", "Investor B", "Investor C", "Investor D", "Investor E", "Investor F"].map(
                (n, i) => (
                  <Reveal key={n} delay={i * 60}>
                    <div className="bg-background px-5 py-6 text-sm text-foreground">{n}</div>
                  </Reveal>
                ),
              )}
            </div>

            <Reveal delay={120}>
              <div className="flex flex-col items-center">
                <div className="my-6 h-10 w-px bg-border-strong" aria-hidden />
                <div className="w-full border-y border-border-strong py-8 text-center">
                  <div className="display-xl text-3xl md:text-5xl">Nizek Venture Studio Fund A</div>
                  <div className="label-xs mt-4">Abu Dhabi, UAE</div>
                </div>
                <div className="my-6 h-10 w-px bg-border-strong" aria-hidden />
              </div>
            </Reveal>

            <Reveal delay={60}>
              <div className="flex flex-wrap items-end justify-between gap-6 border border-border px-8 py-10">
                <div>
                  <div className="label-xs">Portfolio companies</div>
                  <p className="mt-3 max-w-md text-sm leading-relaxed text-muted-foreground">
                    Startup 01 through Startup 20 — every company created through the venture studio
                    is held inside Fund A.
                  </p>
                </div>
                <div className="num text-5xl text-foreground md:text-7xl">{PLANNED_STARTUPS}</div>
              </div>
            </Reveal>


            <p className="mt-10 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              Nizek Venture Studio Fund A is being structured through Abu Dhabi, UAE.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <p className="display-xl mt-16 max-w-4xl text-2xl md:text-3xl">
            Investors hold one position in Fund A. Fund A holds the underlying portfolio. As the
            portfolio grows, that ownership position stays the same.
          </p>
        </Reveal>

        <div className="mt-16 grid grid-cols-1 gap-px border border-border bg-border md:grid-cols-3">
          {[
            [
              "One Ownership Position",
              "Investors hold one ownership position in Fund A rather than maintaining separate holdings across every portfolio company.",
            ],
            [
              "Centralized Portfolio",
              "The equity positions created through the venture studio are held within one investment vehicle.",
            ],
            [
              "Scalable Structure",
              "New portfolio companies can be added to Fund A while investor ownership remains consolidated through the same structure.",
            ],
          ].map(([t, d], i) => (
            <Reveal key={t} delay={i * 70}>
              <div className="h-full bg-background p-10">
                <div className="num text-xs text-subtle">{String(i + 1).padStart(2, "0")}</div>
                <div className="display-xl mt-8 text-2xl md:text-3xl">{t}</div>
                <p className="mt-6 text-sm leading-relaxed text-muted-foreground">{d}</p>
              </div>
            </Reveal>
          ))}
        </div>

        <Reveal>
          <p className="display-xl mt-16 max-w-4xl text-2xl md:text-3xl">
            One investment vehicle. A growing portfolio of companies. One clear ownership position.
          </p>
        </Reveal>
      </Section>


      {/* 08 — Venture building agreement */}
      <Section id="venture-building-agreement" invert>
        <SectionHeading
          index="08 — Venture building agreement"
          title="Fund A Builds Through Nizek."
          lede="Rather than employing its own product and technology organisation, Nizek Venture Studio Fund A contracts Nizek as its long-term venture-building partner."
        />

        <Reveal>
          <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
            <p className="text-base leading-relaxed text-muted-foreground">
              Nizek Venture Studio Fund A focuses on identifying opportunities, investing in new
              ventures and building a diversified portfolio of companies. To execute this strategy,
              the Fund enters into a Venture Building Agreement with Nizek.
            </p>
            <p className="text-base leading-relaxed text-muted-foreground">
              Under this agreement, Nizek provides the operational capabilities required to
              repeatedly build and support portfolio companies, including product strategy,
              technical leadership, software engineering, design, founder support and venture
              operations. This structure enables the Fund to leverage an established
              venture-building organisation from day one rather than creating an internal operating
              team.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <div className="mt-16">
            <div className="label-xs">How it works</div>
            <div className="mt-6 grid grid-cols-1 gap-px border border-border bg-border md:grid-cols-4">
              {[
                { step: "01", title: "Fund A", note: "Owns the investment strategy and the portfolio." },
                {
                  step: "02",
                  title: "Venture Building Agreement",
                  note: "Long-term agreement between the Fund and Nizek.",
                },
                {
                  step: "03",
                  title: "Nizek",
                  note: "Operating partner delivering the venture-building capability.",
                },
                {
                  step: "04",
                  title: "Portfolio Companies",
                  note: "Built and supported on behalf of the Fund.",
                },
              ].map((s) => (
                <div key={s.step} className="flex h-full flex-col bg-background p-8">
                  <div className="num text-xs text-subtle">{s.step}</div>
                  <div className="display-xl mt-8 text-lg md:text-xl">{s.title}</div>
                  <p className="mt-5 text-sm leading-relaxed text-muted-foreground">{s.note}</p>
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal>
          <div className="mt-16">
            <div className="label-xs">Capabilities provided under the agreement</div>
            <div className="mt-6 grid grid-cols-1 gap-px border border-border bg-border sm:grid-cols-2 lg:grid-cols-3">
              {[
                "Product Strategy",
                "Technology Leadership",
                "Software Engineering",
                "Product Design",
                "AI & Automation",
                "Founder Support",
                "Go-To-Market Validation",
                "Hiring Support",
                "Operational Guidance",
              ].map((c) => (
                <div key={c} className="bg-background px-6 py-6 text-sm text-foreground">
                  {c}
                </div>
              ))}
            </div>
          </div>
        </Reveal>

        <Reveal>
          <p className="display-xl mt-16 max-w-4xl text-2xl md:text-3xl">
            The Fund owns the investment strategy. Nizek delivers the venture-building capability.
          </p>
        </Reveal>

        <Reveal>
          <div className="mt-16 border border-border bg-background p-8 md:p-10">
            <div className="label-xs">An operating partner from day one</div>
            <p className="mt-6 max-w-3xl text-lg leading-relaxed text-foreground md:text-xl">
              Rather than spending years building an internal operating organisation, Nizek Venture
              Studio Fund A immediately gains access to Nizek's established venture-building
              capabilities through a long-term Venture Building Agreement.
            </p>
            <p className="mt-6 max-w-3xl text-sm leading-relaxed text-muted-foreground">
              This structure allows the Fund to focus on identifying exceptional founders, investing
              in new ventures and building a diversified portfolio, while Nizek provides the
              experienced team, operating systems and venture-building expertise required to execute
              consistently across every portfolio company.
            </p>
          </div>
        </Reveal>

        <Reveal>
          <p className="display-xl mt-16 max-w-4xl text-2xl md:text-3xl">
            The Fund provides the investment strategy. Nizek provides the venture-building
            capability. Together they create companies.
          </p>
        </Reveal>

      </Section>

      {/* 09 — Investor advantages */}
      <Section id="advantages">
        <SectionHeading index="09 — Investor advantages" title="Why This Works For The Investor." />
        <div className="grid grid-cols-1 gap-px border border-border bg-border lg:grid-cols-3">
          <Reveal>
            <div className="flex h-full flex-col bg-background p-10">
              <div className="num text-xs text-subtle">01</div>
              <div className="display-xl mt-8 text-3xl md:text-4xl">Diversification</div>
              <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
                Participation across 20 companies, built one each quarter over five years, means no
                single startup determines the entire portfolio outcome.
              </p>
            </div>
          </Reveal>
          <Reveal delay={100}>
            <div className="flex h-full flex-col bg-background p-10">
              <div className="num text-xs text-subtle">02</div>
              <div className="display-xl mt-8 text-3xl md:text-4xl">Early Visibility</div>
              <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
                Investors see companies from the beginning, and watch how they actually behave over
                time.
              </p>
              <div className="mt-8 flex flex-col">
                {["Idea", "Validation", "MVP", "Traction", "Fundraising", "Growth"].map((s, i) => (
                  <div
                    key={s}
                    className="flex items-baseline gap-4 border-b border-border py-3 last:border-b-0"
                  >
                    <span className="num text-xs text-subtle">{String(i + 1).padStart(2, "0")}</span>
                    <span className="text-sm text-foreground">{s}</span>
                  </div>
                ))}
              </div>
            </div>
          </Reveal>
          <Reveal delay={200}>
            <div className="flex h-full flex-col bg-background p-10">
              <div className="num text-xs text-subtle">03</div>
              <div className="display-xl mt-8 text-3xl md:text-4xl">Follow-On Opportunity</div>
              <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
                Investors can identify the strongest companies early and may have opportunities to
                participate directly in future funding rounds.
              </p>
              <p className="mt-auto pt-10 text-xs leading-relaxed text-subtle">
                This does not constitute guaranteed allocation, priority rights or first-refusal
                rights unless defined in the legal agreements.
              </p>
            </div>
          </Reveal>
          <Reveal delay={300} className="lg:col-span-3">
            <div className="flex h-full flex-col bg-background p-10">
              <div className="num text-xs text-subtle">04</div>
              <div className="grid grid-cols-1 gap-10 lg:grid-cols-2">
                <div>
                  <div className="display-xl mt-8 text-3xl md:text-4xl">
                    Quarterly Portfolio Reporting
                  </div>
                  <p className="mt-6 text-sm leading-relaxed text-muted-foreground">
                    Every portfolio company is required to submit a quarterly performance report.
                    Fund A stakeholders receive access to these reports, creating ongoing visibility
                    into how the portfolio companies are performing throughout the investment
                    period.
                  </p>
                </div>
                <div className="flex flex-col justify-between gap-8 lg:mt-8">
                  <div>
                    <p className="text-sm leading-relaxed text-foreground">
                      Investors do not have to wait until the end of the five-year period to
                      understand how the portfolio is performing.
                    </p>
                    <p className="mt-3 text-sm leading-relaxed text-muted-foreground">
                      Quarterly reporting creates a continuous view of the companies held inside
                      Nizek Venture Studio Fund A.
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </Reveal>
        </div>
      </Section>


      {/* 09 — The investment: terms + simulator */}
      <Section id="investment" invert>
        <SectionHeading
          index="10 — The investment"
          title="Choose Your Position. Model The Outcome."
          lede={`Nizek Venture Studio Fund A is limited to ${TOTAL_SEATS} ownership positions. Each position represents ${SEAT_OWNERSHIP}% ownership in the Fund and requires a ${kd(SEAT_QUARTERLY_COMMITMENT)} capital call every three months, paid quarterly in advance.`}
        />

        {/* Part 2 — the commitment, stated once */}
        <Reveal>
          <div className="grid grid-cols-2 gap-px border border-border bg-border lg:grid-cols-4">
            {[
              [`${SEAT_OWNERSHIP}%`, "Ownership per position"],
              [kd(SEAT_QUARTERLY_COMMITMENT), "Payable quarterly in advance"],
              ["Quarterly", "Paid in advance"],
              ["5 years", "Commitment period"],
            ].map(([v, l]) => (
              <div key={l} className="bg-background px-8 py-7">
                <div className="num text-2xl text-foreground md:text-3xl">{v}</div>
                <div className="label-xs mt-6 text-muted-foreground">{l}</div>
              </div>
            ))}
          </div>
        </Reveal>

        <Reveal>
          <p className="mt-6 w-full text-[11px] leading-relaxed text-subtle">
            The first quarterly payment is made in advance before the investment period begins.
            Thereafter, one payment is due at the beginning of each quarter throughout the five-year
            commitment.
          </p>
        </Reveal>

        {/* Part 3 — select your ownership */}
        <Reveal>
          <div className="mt-16 md:mt-24">
            <div className="label-xs">Select your ownership</div>
            <div className="mt-8 grid grid-cols-2 gap-px border border-border bg-border md:grid-cols-3 lg:grid-cols-6">
              {Array.from({ length: TOTAL_SEATS }, (_, i) => {
                const n = i + 1;
                const reserved = RESERVED_SEATS.includes(n);
                const rank = reserved ? 0 : n - RESERVED_SEATS.filter((r) => r < n).length;
                const active = !reserved && rank <= result.seats;
                return (
                  <button
                    key={n}
                    type="button"
                    disabled={reserved}
                    onClick={() => !reserved && set("seats", rank)}
                    aria-pressed={active}
                    aria-label={
                      reserved
                        ? `${investorPosition(n)} committed`
                        : `Select up to ${investorPosition(n)}`
                    }
                    className={`group flex aspect-square flex-col justify-between p-5 text-left transition-colors duration-300 md:p-6 ${
                      reserved
                        ? "cursor-not-allowed bg-background text-subtle"
                        : active
                          ? "bg-foreground text-background"
                          : "bg-background hover:bg-muted"
                    }`}
                  >
                    <span className="num text-[11px] opacity-60">{investorPosition(n)}</span>
                    <span className="block">
                      <span className="label-xs block">
                        {reserved ? "Committed" : active ? "Selected" : "Available"}
                      </span>
                      <span className="num mt-2 block text-2xl tracking-tight md:text-3xl">
                        {reserved ? "—" : `${SEAT_OWNERSHIP.toFixed(1)}%`}
                      </span>
                    </span>
                  </button>
                );
              })}
            </div>
          </div>

        </Reveal>
      {/* Part 4 — the simulator, assuming the selection above */}
        <div id="model">
          {panelOpen && (
            <button
              type="button"
              aria-label="Close assumptions"
              onClick={() => setPanelOpen(false)}
              className="fixed inset-0 z-40 bg-black/70"
            />
          )}

          <aside
            className={`fixed right-0 top-0 z-50 h-screen w-full max-w-[420px] overflow-y-auto border-l border-border bg-background px-6 py-8 transition-transform duration-300 lg:px-8 ${
              panelOpen ? "translate-x-0" : "pointer-events-none translate-x-full"
            }`}
            aria-hidden={!panelOpen}
          >

            <div className="flex items-center justify-between gap-4">
              <div className="label-xs">Your assumptions</div>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                className="label-xs transition-colors hover:text-foreground"
              >
                Close
              </button>
            </div>
            {investmentGroups.map((g) => (
              <div key={g} className="mt-10">
                <div className="border-b border-border-strong pb-3 text-sm text-foreground">{g}</div>
                {investmentControls
                  .filter((c) => c.group === g)
                  .map((c) => (
                    <StudioControl
                      key={c.key}
                      meta={c}
                      value={inputs[c.key]}
                      base={defaultInvestmentInputs[c.key]}
                      onChange={set}
                      onReset={reset}
                    />
                  ))}
                {g === "Company value" && (
                  <div className="mt-8">
                    <div className="label-xs">
                      Successful companies &amp; Estimated Enterprise Value
                    </div>
                    {cohortExitControls.map((c) => (
                      <div key={c.index} className="border-b border-border py-5">
                        <div className="text-sm text-foreground">{c.label}</div>
                        <div className="mt-4 flex items-baseline justify-between gap-4">
                          <label
                            htmlFor={`cohort-success-${c.index}`}
                            className="text-sm text-muted-foreground"
                          >
                            Successful companies
                          </label>
                          <ValueField
                            label={`${c.label} successful companies`}
                            display={String(inputs.successesByYear?.[c.index] ?? 0)}
                            value={inputs.successesByYear?.[c.index] ?? 0}
                            min={c.successMin}
                            max={c.successMax}
                            onCommit={(v) => setCohortSuccess(c.index, Math.round(v))}
                          />
                        </div>
                        <input
                          id={`cohort-success-${c.index}`}
                          type="range"
                          min={c.successMin}
                          max={c.successMax}
                          step={c.successStep}
                          value={inputs.successesByYear?.[c.index] ?? 0}
                          onChange={(e) => setCohortSuccess(c.index, Number(e.target.value))}
                          className="mt-4"
                          aria-label={`${c.label} successful companies`}
                        />
                        {Array.from({ length: inputs.successesByYear?.[c.index] ?? 0 }, (_, k) => {
                          const val = inputs.exitValuesByYear?.[c.index]?.[k] ?? 0;
                          const id = `cohort-eev-${c.index}-${k}`;
                          return (
                            <div key={k} className="mt-5">
                              <div className="flex items-baseline justify-between gap-4">
                                <label htmlFor={id} className="text-sm text-muted-foreground">
                                  {(inputs.successesByYear?.[c.index] ?? 0) > 1
                                    ? `Estimated enterprise value · Company ${k + 1}`
                                    : "Estimated enterprise value"}
                                </label>
                                <ValueField
                                  label={`${c.label} estimated enterprise value ${k + 1}`}
                                  display={kd(val)}
                                  value={val}
                                  min={c.min}
                                  max={c.max}
                                  onCommit={(v) => setCohortExit(c.index, k, v)}
                                />
                              </div>
                              <input
                                id={id}
                                type="range"
                                min={c.min}
                                max={c.max}
                                step={c.step}
                                value={val}
                                onChange={(e) => setCohortExit(c.index, k, Number(e.target.value))}
                                className="mt-4"
                                aria-label={`${c.label} estimated enterprise value ${k + 1}`}
                              />
                            </div>
                          );
                        })}
                        <div className="mt-3 flex items-start justify-between gap-4">
                          <span className="text-[11px] leading-relaxed text-subtle">{c.help}</span>
                          <button
                            type="button"
                            onClick={() =>
                              setInputs((p) => ({
                                ...p,
                                successesByYear: (p.successesByYear ?? []).map((g2, idx) =>
                                  idx === c.index
                                    ? defaultInvestmentInputs.successesByYear[c.index] ?? 0
                                    : g2,
                                ),
                                exitValuesByYear: (p.exitValuesByYear ?? []).map((row, idx) =>
                                  idx === c.index
                                    ? [...(defaultInvestmentInputs.exitValuesByYear[c.index] ?? [])]
                                    : row,
                                ),
                              }))
                            }
                            className="label-xs shrink-0 transition-colors hover:text-foreground"
                          >
                            Reset
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            ))}
          </aside>


          <div className="pt-px">
            <div className="flex flex-wrap items-center justify-between gap-4 border border-border px-8 py-6">
              <div className="flex items-center gap-3">
                <span className="h-1.5 w-1.5 animate-pulse rounded-full bg-foreground" aria-hidden />
                <span className="label-xs">Live — venture assumptions</span>
              </div>
              <button
                type="button"
                onClick={() => setPanelOpen(true)}
                className="border border-border-strong px-5 py-2.5 text-xs uppercase tracking-[0.18em] text-foreground transition-colors hover:bg-foreground hover:text-background"
              >
                Show assumptions
              </button>
            </div>

            <div className="mt-px grid grid-cols-1 gap-px border border-border bg-border md:grid-cols-3">
              {[
                {
                  l: "Positions selected",
                  v: result.seats,
                  f: (v: number) => `${Math.round(v)}`,
                  note: Array.from({ length: TOTAL_SEATS }, (_, i) => i + 1)
                    .filter(
                      (n) =>
                        !RESERVED_SEATS.includes(n) &&
                        n - RESERVED_SEATS.filter((r) => r < n).length <= result.seats,
                    )
                    .map((n) => investorPosition(n))
                    .join(" + "),
                },
                {
                  l: "Fund ownership",
                  v: result.ownershipPercent,
                  f: (v: number) => `${v.toFixed(1)}%`,
                  note: "Ownership in Nizek Venture Studio Fund A",
                },
                {
                  l: "Quarterly capital call",
                  v: result.annualCommitment / 4,
                  f: kd,
                  note: "Paid quarterly in advance",
                },
              ].map((k) => (
                <div key={k.l} className="bg-background p-8">
                  <div className="label-xs">{k.l}</div>
                  <div className="num mt-8 text-2xl tracking-tight text-foreground md:text-4xl">
                    <AnimatedNumber value={k.v} format={k.f} />
                  </div>
                  <div className="mt-4 text-[11px] leading-relaxed text-subtle">{k.note}</div>
                </div>
              ))}
            </div>


            {/* Primary outputs */}
            <div className="mt-px border border-border">
              {[
                {
                  step: "01",
                  label: "Investor estimated value",
                  note: "Your share of the Fund's equity in the successful companies",
                  value: result.investorValue,
                  format: kd,
                },
                {
                  step: "02",
                  label: "MOIC",
                  note: "Derived from the assumptions selected above.",
                  value: result.moic,
                  format: (v: number) => multiple(v, 2),
                },
                {
                  step: "03",
                  label: "Estimated profit",
                  note: "Value created above the capital committed",
                  value: result.investorProfit,
                  format: kd,
                },
              ].map((row) => (
                <div
                  key={row.label}
                  className="flex flex-col gap-4 border-b border-border px-8 py-10 last:border-b-0 md:flex-row md:items-end md:justify-between md:px-12"
                >
                  <div>
                    <div className="flex items-center gap-4">
                      <span className="num text-[11px] text-subtle">{row.step}</span>
                      <div className="label-xs">{row.label}</div>
                    </div>
                    <div className="mt-3 max-w-sm text-xs leading-relaxed text-subtle">
                      {row.note}
                    </div>
                  </div>
                  <div className="num text-right text-4xl leading-none text-foreground md:text-7xl">
                    <AnimatedNumber value={row.value} format={row.format} />
                  </div>
                </div>
              ))}
            </div>

            <p className="mx-auto mt-6 max-w-3xl text-center text-[11px] leading-relaxed text-subtle">
              The figures shown are scenario-based estimates derived from the assumptions selected
              above. Actual investment performance will depend on the performance of the underlying
              portfolio companies.
            </p>

            {/* The portfolio, year by year — hidden for now, kept for later */}
            {SHOW_COHORT_BREAKDOWN && (
            <div className="mt-20">
              <div className="label-xs">How the portfolio is built, one cohort at a time</div>
              <p className="mt-4 max-w-2xl text-xs leading-relaxed text-subtle">
                Every year a new cohort of startups is created. Most do not succeed. Each cohort is
                modeled using the Estimated Enterprise Value of its successful companies — earlier
                cohorts carry higher values because they have had more time to mature.
              </p>

              <div className="mt-8 border border-border">
                {result.cohorts.map((c) => {
                  const share = maxCohort > 0 ? c.portfolioValue / maxCohort : 0;
                  return (
                    <Reveal key={c.year} delay={(c.year - 1) * 60}>
                      <div className="border-b border-border px-6 py-7 last:border-b-0 md:px-10">
                        <div className="grid grid-cols-2 items-start gap-x-6 gap-y-6 sm:grid-cols-3 lg:grid-cols-5">
                          <div className="display-xl col-span-2 min-w-0 text-2xl sm:col-span-3 lg:col-span-1">
                            Year {c.year}
                          </div>
                          {[
                            ["Successes", fmtNumber(c.successes), null],
                            [
                              "EEV",
                              kd(c.portfolioValue),
                              c.exitValues.length > 1
                                ? `${c.exitValues
                                    .map((v) => kd(v).replace("KD", ""))
                                    .join(" + ")} = ${kd(c.portfolioValue).replace("KD", "")}`
                                : null,
                            ],
                            ["Fund equity", kd(c.nizekEquityValue), null],
                            ["Investor equity", kd(c.investorValue), null],
                          ].map(([l, v, breakdown]) => (
                            <div key={l as string} className="min-w-0">
                              <div
                                className="label-xs"
                                title={l === "EEV" ? "Estimated enterprise value" : undefined}
                              >
                                {l}
                              </div>
                              <div className="num mt-2 break-words text-xs text-foreground">{v}</div>
                              {breakdown ? (
                                <div className="num mt-1 break-words text-[10px] text-muted-foreground">
                                  {breakdown}
                                </div>
                              ) : null}
                            </div>
                          ))}
                        </div>
                        <div className="mt-5 h-px w-full bg-border">
                          <div
                            className="h-px bg-foreground"
                            style={{
                              width: `${Math.max(share * 100, 0.5)}%`,
                              transition: "width 500ms cubic-bezier(0.16,1,0.3,1)",
                            }}
                          />
                        </div>
                      </div>
                    </Reveal>
                  );
                })}
              </div>
            </div>
            )}

          </div>
        </div>
      </Section>


      {/* 11 — Team */}
      <TeamSection />

      {/* 12 — Request allocation */}
      <ReserveSection />
    </div>
  );
}
