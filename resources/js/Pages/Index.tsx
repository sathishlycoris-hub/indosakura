import Layout from "@/components/layout/Layout";
import { Link, useForm, usePage, Head } from "@inertiajs/react";
import { useEffect, useRef } from "react";
import AOS from "aos";
import "aos/dist/aos.css";
import {
  ArrowUpRight, ArrowLeft, ArrowRight, Check, Cpu, Database, Globe, Code, Cloud,
  ShieldCheck, Network, Sparkles, FileText, RefreshCw,
} from "lucide-react";
import { HOME_ICONS, HomeIconName } from "@/lib/homeIcons";

// ── Types ────────────────────────────────────────────────────────────────────

interface IndustryItem {
  icon?: string; title: string; title_ja?: string;
  description?: string; description_ja?: string;
  cta_label?: string; cta_label_ja?: string; url?: string;
}
interface OtherSolution { title: string; title_ja?: string; url?: string; }
interface BridgeLink { title: string; title_ja?: string; description?: string; description_ja?: string; url?: string; }
interface BuildPoint { text: string; text_ja?: string; }

// All homepage CMS fields (hero_*, stat*_, feat*_, corp_*, section texts …).
// Bilingual fields come as <key> and <key>_ja.
interface HomepageSettings {
  hero_image: string | null;
  industries?: IndustryItem[] | null;
  other_solutions?: OtherSolution[] | null;
  bridge_links?: BridgeLink[] | null;
  build_points?: BuildPoint[] | null;
  [key: string]: any;
}

interface Seo { meta_title?: string; meta_description?: string; meta_keywords?: string; }

interface Service { id: number; title: string; title_ja?: string | null; slug: string; hero_description?: string | null; hero_description_ja?: string | null; }
interface Solution { id: number; title: string; title_ja?: string | null; slug: string; hero_description?: string | null; hero_description_ja?: string | null; }
interface CaseStudy {
  slug: string; title: string; title_ja?: string; hero_image?: string | null;
  hero_description?: string; hero_description_ja?: string; tags?: string; tags_ja?: string;
}
interface Insight {
  id: number; slug: string; date?: string | null;
  category?: string | null; category_ja?: string | null;
  title: string; title_ja?: string | null;
  short_description?: string | null; short_description_ja?: string | null;
}

interface IndexProps {
  homepage: HomepageSettings;
  seo?: Seo | null;
  insights?: Insight[];
  services: Service[];
  solutions?: Solution[];
  caseStudies?: CaseStudy[];
}

// ── Helpers ──────────────────────────────────────────────────────────────────

const serviceIcons = [Cpu, RefreshCw, Database, Code, Cloud];
const solutionIcons = [Sparkles, FileText, RefreshCw, ShieldCheck, Database];
const featIcons = [ShieldCheck, Globe, Code, Network];
const bandColors = ["bg-pink-50", "bg-blue-50", "bg-emerald-50"];

const stripHtml = (html?: string | null) =>
  (html ?? "").replace(/<[^>]+>/g, " ").replace(/&nbsp;/g, " ").replace(/\s+/g, " ").trim();

/** Link that works for internal pages, #anchors and external URLs. */
const AppLink = ({ href, className, children }: { href?: string | null; className?: string; children: React.ReactNode }) => {
  let url = (href ?? "").trim();
  if (!url) return <span className={className}>{children}</span>;

  if (/^(https?:)?\/\//i.test(url)) {
    return <a href={url} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
  }
  if (/^(#|mailto:|tel:)/i.test(url)) {
    return <a href={url} className={className}>{children}</a>;
  }
  // "example.com/page" typed without https://
  if (!url.startsWith("/") && /^[^\s/]+\.[a-z]{2,}(\/|$)/i.test(url)) {
    return <a href={`https://${url}`} target="_blank" rel="noopener noreferrer" className={className}>{children}</a>;
  }
  if (!url.startsWith("/")) url = `/${url}`;
  return <Link href={url} className={className}>{children}</Link>;
};

const Eyebrow = ({ num, label }: { num: string; label: string }) => (
  <p className="text-[11px] font-bold tracking-[0.18em] text-primary uppercase mb-3">
    {num} / {label}
  </p>
);

const SectionHead = ({ num, label, heading, intro, light = false }: {
  num: string; label: string; heading: string; intro?: string; light?: boolean;
}) => (
  <div className="mb-10 max-w-3xl">
    <Eyebrow num={num} label={label} />
    <h2 className={`text-3xl md:text-4xl font-bold tracking-tight leading-tight whitespace-pre-line ${light ? "text-white" : "text-foreground"}`}>
      {heading}
    </h2>
    {intro && <p className={`mt-4 leading-relaxed ${light ? "text-white/80" : "text-muted-foreground"}`}>{intro}</p>}
  </div>
);

/** Colours `highlight` inside `text` with the brand colour. */
const Highlighted = ({ text, highlight }: { text: string; highlight?: string }) => {
  if (!highlight || !text.includes(highlight)) return <>{text}</>;
  const parts = text.split(highlight);
  return (
    <>
      {parts.map((p, i) => (
        <span key={i}>
          {p}
          {i < parts.length - 1 && <span className="text-primary">{highlight}</span>}
        </span>
      ))}
    </>
  );
};

// ── Page ─────────────────────────────────────────────────────────────────────

const Index = ({
  homepage,
  seo = null,
  insights = [],
  services = [],
  solutions = [],
  caseStudies = [],
}: IndexProps) => {
  const { lang } = usePage<{ lang: "en" | "ja" }>().props;

  useEffect(() => {
    AOS.init({ duration: 700, easing: "ease-out-cubic", once: true, offset: 60 });
  }, []);

  const h = homepage;
  const t = (en?: string | null, ja?: string | null) => (lang === "ja" ? ja || en || "" : en || "");
  /** Bilingual homepage field by base key, e.g. tx("hero_eyebrow") */
  const tx = (key: string) => t(h[key], h[`${key}_ja`]);
  const arr = <T,>(v: T[] | null | undefined): T[] => (Array.isArray(v) ? v : []);

  const safeServices = Array.isArray(services) ? services : [];
  const safeSolutions = Array.isArray(solutions) ? solutions : [];
  const safeInsights = Array.isArray(insights) ? insights : [];
  const industries = arr(h.industries);
  const otherSolutions = arr(h.other_solutions);
  const bridgeLinks = arr(h.bridge_links);
  const buildPoints = arr(h.build_points);

  // Solutions carousel
  const solutionsRef = useRef<HTMLDivElement>(null);
  const scrollSolutions = (dir: 1 | -1) => {
    const el = solutionsRef.current;
    if (!el) return;
    el.scrollBy({ left: dir * Math.max(el.clientWidth * 0.8, 280), behavior: "smooth" });
  };

  const heroImage = h.hero_image ? `/storage/${h.hero_image}` : "/image/osaka.jpg";

  const stats = [1, 2, 3, 4].map((n) => ({
    value: h[`stat${n}_value`],
    label: t(h[`stat${n}_label`], h[`stat${n}_label_ja`]),
    sub: t(h[`stat${n}_sub`], h[`stat${n}_sub_ja`]),
  }));

  const feats = [1, 2, 3, 4].map((n) => ({
    Icon: featIcons[n - 1],
    label: t(h[`feat${n}_label`], h[`feat${n}_label_ja`]),
    sub: t(h[`feat${n}_sub`], h[`feat${n}_sub_ja`]),
  }));

  const btnPrimary = "inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90 transition";
  const btnOutline = "inline-flex items-center gap-2 rounded-md border border-border bg-white px-5 py-2.5 text-sm font-semibold text-foreground hover:bg-muted transition";

  // ── Enquiry form ──
  const form = useForm({ name: "", email: "", company: "", service: "", requirements: "", website: "" });
  const submitEnquiry = (e: React.FormEvent) => {
    e.preventDefault();
    form.post("/home-enquiry", { preserveScroll: true });
  };
  const fieldCls = "w-full rounded-md border border-border bg-background px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary/30";

  return (
    <Layout>
      <Head>
        <title>{seo?.meta_title ?? (lang === "en" ? "Indo Sakura Software Japan" : "インドサクラソフトウェアジャパン")}</title>
        {seo?.meta_description && <meta name="description" content={seo.meta_description} />}
        {seo?.meta_keywords && <meta name="keywords" content={seo.meta_keywords} />}
      </Head>

      {/* ── HERO ──────────────────────────────────────────────────────── */}
      <section className="bg-gradient-to-b from-white via-pink-50 to-[#FBDDE9]">
        <div className="max-w-6xl mx-auto px-4 lg:px-8 py-12 lg:py-16 grid lg:grid-cols-[1.15fr_0.85fr] gap-10 items-center">
          <div>
            {tx("hero_eyebrow") && (
              <p className="text-[11px] font-bold tracking-[0.18em] text-primary uppercase mb-5">{tx("hero_eyebrow")}</p>
            )}
            <h1 className="text-4xl sm:text-5xl font-bold tracking-tight leading-[1.1] text-foreground">
              <Highlighted text={t(h.hero_heading, h.hero_heading_ja)} highlight={tx("hero_highlight")} />
            </h1>
            <p className="mt-6 text-muted-foreground leading-relaxed max-w-xl">{t(h.hero_subtext, h.hero_subtext_ja)}</p>

            <div className="mt-8 flex flex-wrap gap-3">
              {tx("hero_cta1_label") && (
                <AppLink href={h.hero_cta1_url} className={btnPrimary}>
                  {tx("hero_cta1_label")} <ArrowUpRight className="w-4 h-4" />
                </AppLink>
              )}
              {tx("hero_cta2_label") && (
                <AppLink href={h.hero_cta2_url} className={btnOutline}>
                  {tx("hero_cta2_label")}
                </AppLink>
              )}
            </div>

            {t(h.hero_tagline, h.hero_tagline_ja) && (
              <div
                className="mt-6 text-sm text-muted-foreground [&_p]:m-0"
                dangerouslySetInnerHTML={{ __html: t(h.hero_tagline, h.hero_tagline_ja) }}
              />
            )}
          </div>

          <div className="relative h-[340px] sm:h-[420px] lg:h-[460px] rounded-2xl overflow-hidden shadow-xl">
            <img src={heroImage} alt="Indo Sakura" className="absolute inset-0 w-full h-full object-cover" />
            <div className="absolute inset-0 bg-gradient-to-t from-black/75 via-black/10 to-transparent" />
            {(tx("hero_image_title") || tx("hero_image_sub")) && (
              <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
                <p className="text-lg font-bold">{tx("hero_image_title")}</p>
                <p className="text-sm text-white/80 mt-1">{tx("hero_image_sub")}</p>
              </div>
            )}
          </div>
        </div>

        {/* Stats strip */}
        <div className="border-y border-pink-200 bg-white/70 backdrop-blur-sm">
          <div className="max-w-6xl mx-auto px-4 lg:px-8 grid grid-cols-2 lg:grid-cols-4">
            {stats.map((s, i) => (
              <div key={i} className={`py-6 px-2 lg:px-6 ${i > 0 ? "lg:border-l border-border" : ""}`}>
                <p className="text-3xl font-bold text-primary leading-none">{s.value}</p>
                <p className="mt-2 text-sm text-muted-foreground">{s.label}</p>
                {s.sub && <p className="text-sm text-muted-foreground/80">{s.sub}</p>}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* ── 01 WHAT WE DO ─────────────────────────────────────────────── */}
      <section id="services" className="py-16 bg-[#F1F5FA]">
        <div className="max-w-6xl mx-auto px-4 lg:px-8">
          <SectionHead num="01" label={tx("services_label")} heading={tx("services_heading")} intro={t(h.services_intro, h.services_intro_ja)} />
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
            {safeServices.map((service, index) => {
              const Icon = serviceIcons[index % serviceIcons.length];
              const title = t(service.title, service.title_ja);
              const desc = stripHtml(t(service.hero_description, service.hero_description_ja));
              return (
                <div key={service.id} data-aos="fade-up" data-aos-delay={index * 60}
                  className="bg-card rounded-xl border border-border p-5 flex flex-col hover:shadow-md transition-shadow">
                  <div className="w-10 h-10 rounded-lg bg-pink-50 text-primary flex items-center justify-center mb-4">
                    <Icon className="w-5 h-5" />
                  </div>
                  <h3 className="font-semibold text-base leading-snug mb-2">{title}</h3>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-4 mb-4">{desc}</p>
                  <Link href={`/services/${service.slug}`}
                    className="mt-auto flex items-center justify-between text-sm font-semibold text-primary hover:underline">
                    {tx("services_card_cta")} <ArrowUpRight className="w-3.5 h-3.5" />
                  </Link>
                </div>
              );
            })}
          </div>
        </div>
      </section>

      {/* ── 02 WHO WE SERVE ───────────────────────────────────────────── */}
      {industries.length > 0 && (
        <section id="industries" className="py-16">
          <div className="max-w-6xl mx-auto px-4 lg:px-8">
            <SectionHead num="02" label={tx("industries_label")} heading={tx("industries_heading")} intro={tx("industries_intro")} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
              {industries.map((item, i) => {
                const Icon = HOME_ICONS[(item.icon as HomeIconName) ?? "factory"] ?? HOME_ICONS.factory;
                return (
                  <div key={i} data-aos="fade-up" data-aos-delay={i * 60}
                    className="bg-card rounded-xl border border-border p-5 flex flex-col hover:shadow-md transition-shadow">
                    <div className="w-10 h-10 rounded-lg bg-pink-50 text-primary flex items-center justify-center mb-4">
                      <Icon className="w-5 h-5" />
                    </div>
                    <h3 className="font-semibold text-base mb-2">{t(item.title, item.title_ja)}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed mb-4">{t(item.description, item.description_ja)}</p>
                    <AppLink href={item.url}
                      className="mt-auto flex items-center justify-between text-sm font-semibold text-primary hover:underline">
                      <span>{t(item.cta_label, item.cta_label_ja) || (lang === "ja" ? "活用事例を見る" : "Explore use cases")}</span>
                      <ArrowUpRight className="w-3.5 h-3.5" />
                    </AppLink>
                  </div>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── 03 PRODUCTS & SOLUTIONS ───────────────────────────────────── */}
      <section className="py-16 bg-[#F1F5FA]">
        <div className="max-w-6xl mx-auto px-4 lg:px-8">
          <SectionHead num="03" label={tx("solutions_label")} heading={tx("solutions_heading")} intro={t(h.solutions_intro, h.solutions_intro_ja)} />
          <div className="relative">
            {safeSolutions.length > 3 && (
              <div className="flex justify-end gap-2 mb-4">
                <button type="button" onClick={() => scrollSolutions(-1)} aria-label="Previous"
                  className="w-9 h-9 rounded-full border border-border bg-card flex items-center justify-center hover:border-primary hover:text-primary transition">
                  <ArrowLeft className="w-4 h-4" />
                </button>
                <button type="button" onClick={() => scrollSolutions(1)} aria-label="Next"
                  className="w-9 h-9 rounded-full border border-border bg-card flex items-center justify-center hover:border-primary hover:text-primary transition">
                  <ArrowRight className="w-4 h-4" />
                </button>
              </div>
            )}
            <div ref={solutionsRef}
              className="flex gap-5 overflow-x-auto snap-x snap-mandatory scroll-smooth pb-4 [scrollbar-width:thin]">
            {safeSolutions.map((solution, index) => {
              const Icon = solutionIcons[index % solutionIcons.length];
              return (
                <div key={solution.id}
                  className="snap-start shrink-0 w-[85%] sm:w-[calc(50%-10px)] lg:w-[calc(33.333%-14px)] bg-card rounded-xl border border-border overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                  <div className={`${bandColors[index % bandColors.length]} h-24 flex items-center px-6`}>
                    <div className="w-11 h-11 rounded-lg bg-white shadow-sm text-primary flex items-center justify-center">
                      <Icon className="w-5 h-5" />
                    </div>
                  </div>
                  <div className="p-6 flex flex-col flex-1">
                    <h3 className="font-semibold text-lg mb-2">{t(solution.title, solution.title_ja)}</h3>
                    <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-4">
                      {stripHtml(t(solution.hero_description, solution.hero_description_ja))}
                    </p>
                    <Link href={`/solutions/${solution.slug}`}
                      className="mt-auto flex items-center justify-between text-sm font-semibold text-primary hover:underline">
                      {tx("solutions_card_cta")} <ArrowUpRight className="w-3.5 h-3.5" />
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
          </div>

          {otherSolutions.length > 0 && (
            <div className="mt-8 flex flex-wrap items-center gap-3">
              <span className="text-sm font-semibold text-foreground">{tx("other_solutions_label")}</span>
              {otherSolutions.map((o, i) => (
                <AppLink key={i} href={o.url}
                  className="inline-flex items-center gap-1 rounded-full border border-border bg-card px-4 py-1.5 text-sm font-medium hover:border-primary hover:text-primary transition">
                  {t(o.title, o.title_ja)} <ArrowUpRight className="w-3 h-3" />
                </AppLink>
              ))}
            </div>
          )}
        </div>
      </section>

      {/* ── 04 OUR WORK / CASE STUDIES ────────────────────────────────── */}
      {caseStudies.length > 0 && (
        <section className="py-16">
          <div className="max-w-6xl mx-auto px-4 lg:px-8">
            <SectionHead num="04" label={tx("work_label")} heading={tx("work_heading")} intro={tx("work_intro")} />
            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-5">
              {caseStudies.map((study, i) => {
                const title = t(study.title, study.title_ja);
                const desc = stripHtml(t(study.hero_description, study.hero_description_ja));
                const tags = t(study.tags, study.tags_ja);
                const category = tags ? tags.split(",")[0].trim() : "";
                return (
                  <Link key={study.slug} href={`/home-case-studies/${study.slug}`} data-aos="fade-up" data-aos-delay={i * 60}
                    className="group bg-card rounded-xl border border-border overflow-hidden flex flex-col hover:shadow-md transition-shadow">
                    {study.hero_image ? (
                      <img src={`/storage/${study.hero_image}`} alt={title}
                        className="w-full h-36 object-cover group-hover:scale-105 transition-transform duration-300" />
                    ) : (
                      <div className="w-full h-36 bg-muted flex items-center justify-center text-xs text-muted-foreground">No Image</div>
                    )}
                    <div className="p-5 flex flex-col flex-1">
                      {category && <p className="text-[10px] font-bold tracking-widest text-primary uppercase mb-2">{category}</p>}
                      <h3 className="font-semibold leading-snug mb-2 line-clamp-2 group-hover:text-primary transition-colors">{title}</h3>
                      {desc && <p className="text-sm text-muted-foreground line-clamp-3 mb-4">{desc}</p>}
                      <span className="mt-auto flex items-center justify-between text-sm font-semibold text-primary">
                        {tx("work_card_cta")} <ArrowUpRight className="w-3.5 h-3.5" />
                      </span>
                    </div>
                  </Link>
                );
              })}
            </div>
          </div>
        </section>
      )}

      {/* ── 05 WHY INDO-SAKURA (corporate info) ───────────────────────── */}
      <section className="py-20 bg-[#F1F5FA] text-foreground">
  <div className="max-w-6xl mx-auto px-4 lg:px-8 grid lg:grid-cols-2 gap-12 items-center">
    <div>
      <Eyebrow num="05" label={tx("why_label")} />
      <h2 className="text-3xl md:text-4xl font-bold leading-tight tracking-tight whitespace-pre-line text-foreground">
        {t(h.corp_heading, h.corp_heading_ja)}
      </h2>
      <p className="mt-6 text-muted-foreground leading-relaxed">
        {t(h.corp_para1, h.corp_para1_ja)}
      </p>
      {t(h.corp_para2, h.corp_para2_ja) && (
        <p className="mt-3 text-muted-foreground leading-relaxed text-sm">
          {t(h.corp_para2, h.corp_para2_ja)}
        </p>
      )}
      {tx("why_cta_label") && (
        <AppLink
          href={h.why_cta_url}
          className="mt-8 inline-flex items-center gap-2 rounded-md bg-primary px-5 py-2.5 text-sm font-semibold text-white hover:bg-primary/90 transition"
        >
          {tx("why_cta_label")} <ArrowUpRight className="w-4 h-4" />
        </AppLink>
      )}
    </div>

    <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
      {feats.map(({ Icon, label, sub }, i) => (
        <div
          key={i}
          data-aos="fade-up"
          data-aos-delay={i * 80}
          className="rounded-xl border border-border bg-card p-5 shadow-sm hover:shadow-md transition-shadow"
        >
          <Icon className="w-5 h-5 text-primary mb-6" />
          <p className="font-semibold text-sm text-foreground">{label}</p>
          <p className="text-sm text-muted-foreground mt-1 leading-relaxed">
            {sub}
          </p>
        </div>
      ))}
    </div>
  </div>
</section>

      {/* ── 06 JAPAN-INDIA BUSINESS BRIDGE ────────────────────────────── */}
      <section className="py-16 bg-[#FAD9E7]">
        <div className="max-w-6xl mx-auto px-4 lg:px-8 grid lg:grid-cols-2 gap-10 items-center">
          <div>
            <Eyebrow num="06" label={tx("bridge_label")} />
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight">{tx("bridge_heading")}</h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">{tx("bridge_intro")}</p>
            {tx("bridge_cta_label") && (
              <AppLink href={h.bridge_cta_url} className={`${btnPrimary} mt-7`}>
                {tx("bridge_cta_label")} <ArrowUpRight className="w-4 h-4" />
              </AppLink>
            )}
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            {bridgeLinks.map((b, i) => (
              <AppLink key={i} href={b.url}
                className="block rounded-xl border border-border bg-white p-4 hover:shadow-md hover:border-primary/40 transition">
                <p className="text-sm font-semibold flex items-center gap-1">{t(b.title, b.title_ja)} <ArrowUpRight className="w-3 h-3" /></p>
                <p className="text-sm text-muted-foreground mt-1">{t(b.description, b.description_ja)}</p>
              </AppLink>
            ))}
          </div>
        </div>
      </section>

      {/* ── 07 INSIGHTS & RESOURCES (latest blogs) ────────────────────── */}
      {safeInsights.length > 0 && (
        <section className="py-16">
          <div className="max-w-6xl mx-auto px-4 lg:px-8">
            <SectionHead num="07" label={tx("insights_label")} heading={tx("insights_heading")} intro={tx("insights_intro")} />
            <div className="grid grid-cols-1 md:grid-cols-3 gap-5">
              {safeInsights.map((b, i) => (
                <Link key={b.id} href={`/blogs/${b.slug}`} data-aos="fade-up" data-aos-delay={i * 80}
                  className="group bg-card rounded-xl border border-border p-6 flex flex-col hover:shadow-md transition-shadow">
                  <p className="text-[10px] font-bold tracking-widest text-primary uppercase mb-3">
                    {[b.date, t(b.category, b.category_ja)].filter(Boolean).join(" · ")}
                  </p>
                  <h3 className="font-semibold text-lg leading-snug mb-3 group-hover:text-primary transition-colors">
                    {t(b.title, b.title_ja)}
                  </h3>
                  <p className="text-sm text-muted-foreground leading-relaxed line-clamp-3 mb-5">
                    {stripHtml(t(b.short_description, b.short_description_ja))}
                  </p>
                  <span className="mt-auto flex items-center gap-1 text-sm font-semibold text-primary">
                    {tx("insights_card_cta")} <ArrowUpRight className="w-3.5 h-3.5" />
                  </span>
                </Link>
              ))}
            </div>
          </div>
        </section>
      )}

      {/* ── 08 LET'S BUILD TOGETHER ───────────────────────────────────── */}
      <section id="contact" className="py-16  bg-[#F1F5FA]">
        <div className="max-w-6xl mx-auto px-4 lg:px-8 grid lg:grid-cols-[1fr_1.1fr] gap-12 items-start">
          <div>
            <Eyebrow num="08" label={tx("build_label")} />
            <h2 className="text-3xl md:text-4xl font-bold tracking-tight leading-tight">{tx("build_heading")}</h2>
            <p className="mt-4 text-muted-foreground leading-relaxed">{tx("build_intro")}</p>
            <ul className="mt-6 space-y-2">
              {buildPoints.map((p, i) => (
                <li key={i} className="flex items-center gap-2 text-sm">
                  <Check className="w-4 h-4 text-primary shrink-0" /> {t(p.text, p.text_ja)}
                </li>
              ))}
            </ul>
          </div>

          <form onSubmit={submitEnquiry} className="bg-card rounded-xl border border-border shadow-sm p-6 space-y-4">
            <h3 className="font-semibold">{tx("build_form_title")}</h3>

            {/* honeypot */}
            <input type="text" name="website" value={form.data.website} onChange={(e) => form.setData("website", e.target.value)}
              tabIndex={-1} autoComplete="off" aria-hidden="true"
              style={{ position: "absolute", left: "-9999px", opacity: 0, height: 0, width: 0 }} />

            <div className="grid sm:grid-cols-2 gap-4">
              <label className="block text-sm font-medium">
                {lang === "ja" ? "お名前" : "Full name"} *
                <input className={`${fieldCls} mt-1`} value={form.data.name}
                  placeholder={lang === "ja" ? "山田 太郎" : "Your name"}
                  onChange={(e) => form.setData("name", e.target.value)} />
                {form.errors.name && <span className="text-destructive text-sm">{form.errors.name}</span>}
              </label>
              <label className="block text-sm font-medium">
                {lang === "ja" ? "ビジネスメール" : "Business email"} *
                <input type="email" className={`${fieldCls} mt-1`} value={form.data.email}
                  placeholder="you@company.com"
                  onChange={(e) => form.setData("email", e.target.value)} />
                {form.errors.email && <span className="text-destructive text-sm">{form.errors.email}</span>}
              </label>
              <label className="block text-sm font-medium">
                {lang === "ja" ? "会社名" : "Company"} *
                <input className={`${fieldCls} mt-1`} value={form.data.company}
                  placeholder={lang === "ja" ? "会社名" : "Company name"}
                  onChange={(e) => form.setData("company", e.target.value)} />
                {form.errors.company && <span className="text-destructive text-sm">{form.errors.company}</span>}
              </label>
              <label className="block text-sm font-medium">
                {lang === "ja" ? "ご興味のあるサービス" : "Service of interest"}
                <select className={`${fieldCls} mt-1`} value={form.data.service}
                  onChange={(e) => form.setData("service", e.target.value)}>
                  <option value="">{lang === "ja" ? "選択してください" : "Select a service"}</option>
                  {safeServices.map((s) => (
                    <option key={s.id} value={s.title}>{t(s.title, s.title_ja)}</option>
                  ))}
                </select>
              </label>
            </div>

            <label className="block text-sm font-medium">
              {lang === "ja" ? "ご相談内容" : "Project requirements"} *
              <textarea rows={4} className={`${fieldCls} mt-1`} value={form.data.requirements}
                placeholder={lang === "ja" ? "プロジェクトの概要をご記入ください" : "Briefly describe your project"}
                onChange={(e) => form.setData("requirements", e.target.value)} />
              {form.errors.requirements && <span className="text-destructive text-sm">{form.errors.requirements}</span>}
            </label>

            <button type="submit" disabled={form.processing}
              className="w-full inline-flex items-center justify-center gap-2 rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground hover:opacity-90 disabled:opacity-60 transition">
              {form.processing ? (lang === "ja" ? "送信中…" : "Sending…") : tx("build_submit_label")}
              <ArrowUpRight className="w-4 h-4" />
            </button>
          </form>
        </div>
      </section>
    </Layout>
  );
};

export default Index;
