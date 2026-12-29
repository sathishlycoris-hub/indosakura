import React from "react";
import { Link, usePage } from "@inertiajs/react";
import { Facebook, Linkedin, Youtube, Instagram, MapPin, ExternalLink, Phone, Mail, ArrowRight } from "lucide-react";

type NavItem = { title: string; title_ja?: string; slug: string };

interface SiteSettings {
  logo_image?: string | null;
  footer_logo_image?: string | null;
  footer_tagline_en?: string; footer_tagline_ja?: string;
  footer_company_heading_en: string;     footer_company_heading_ja: string;
  footer_resources_heading_en: string;   footer_resources_heading_ja: string;
  footer_solutions_heading_en: string;   footer_solutions_heading_ja: string;
  footer_services_heading_en: string;    footer_services_heading_ja: string;
  footer_india_desks_heading_en: string; footer_india_desks_heading_ja: string;
  footer_copyright_en: string;           footer_copyright_ja: string;
  footer_sitemap_en: string;             footer_sitemap_ja: string;
  fc1_en: string; fc1_ja: string; fc1_href: string;
  fc2_en: string; fc2_ja: string; fc2_href: string;
  fc3_en: string; fc3_ja: string; fc3_href: string;
  fc4_en: string; fc4_ja: string; fc4_href: string;
  fc5_en: string; fc5_ja: string; fc5_href: string;
  fr1_en: string; fr1_ja: string; fr1_href: string;
  fr2_en: string; fr2_ja: string; fr2_href: string;
  fr3_en: string; fr3_ja: string; fr3_href: string;
  fr4_en: string; fr4_ja: string; fr4_href: string;
  social_facebook: string;
  social_x: string;
  social_linkedin: string;
  social_youtube: string;
  social_instagram: string;
  // offices row
  [key: string]: any; // fo1_label, fo1_place, fo1_url … footer_phone, footer_email, footer_badge_*
}

const DEFAULTS = {
  footer_company_heading_en:     "Company",     footer_company_heading_ja:     "会社情報",
  footer_resources_heading_en:   "Resources",   footer_resources_heading_ja:   "リソース",
  footer_solutions_heading_en:   "Products",    footer_solutions_heading_ja:   "ソリューション",
  footer_services_heading_en:    "Services",    footer_services_heading_ja:    "サービス",
  footer_india_desks_heading_en: "India-Desk",   footer_india_desks_heading_ja: "インドデスク",
  footer_copyright_en: "© 2026 Indo-Sakura. All rights reserved.",
  footer_copyright_ja: "© 2026 インドサクラ株式会社。無断転載を禁じます。",
  footer_sitemap_en:   "Sitemap", footer_sitemap_ja: "サイトマップ",
  footer_tagline_en: "A Japan-headquartered technology company delivering enterprise AI, software development and digital transformation solutions for global businesses.",
  footer_tagline_ja: "エンタープライズAI、ソフトウェア開発、デジタルトランスフォーメーションを世界中のビジネスに提供する、日本本社のテクノロジー企業です。",
  fc1_en: "About Us",       fc1_ja: "会社概要",       fc1_href: "/corporate/greetings",
  fc2_en: "Corporate Info", fc2_ja: "企業情報",       fc2_href: "/corporate-info",
  fc3_en: "Leadership",     fc3_ja: "リーダーシップ", fc3_href: "/corporate/team",
  fc4_en: "Careers",        fc4_ja: "採用情報",       fc4_href: "/recruitment",
  fc5_en: "Contact Us",     fc5_ja: "お問い合わせ",   fc5_href: "/contact",
  fr1_en: "Insights (Blog)", fr1_ja: "インサイト（ブログ）", fr1_href: "/blogs",
  fr2_en: "Case Studies",    fr2_ja: "導入事例",             fr2_href: "/blogs/casestudies",
  fr3_en: "News & Updates",  fr3_ja: "ニュース＆更新情報",   fr3_href: "/corporate/press-release",
  fr4_en: "", fr4_ja: "", fr4_href: "",
  social_facebook:  "https://www.facebook.com/indosakurasoftwarejapan",
  social_x:         "https://x.com/IndoSakuraJapan/status/1658354411025104896",
  social_linkedin:  "https://www.linkedin.com/company/indo-sakura-software-japan/posts/?feedView=all",
  social_youtube:   "https://www.youtube.com/@IndoSakura",
  social_instagram: "https://www.instagram.com/indosakurasoftware/",
};

const mapUrl = (q: string) => `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(q)}`;

const DEFAULT_OFFICES = [
  { label: "Japan (Headquarters)",       label_ja: "日本（本社）",         place: "Tokyo, Japan",     place_ja: "東京、日本",           url: mapUrl("Tokyo, Japan") },
  { label: "India (Development Center)", label_ja: "インド（開発センター）", place: "Bengaluru, India", place_ja: "ベンガルール、インド", url: mapUrl("Bengaluru, India") },
  { label: "USA",                        label_ja: "アメリカ",             place: "California, USA",  place_ja: "カリフォルニア、アメリカ", url: mapUrl("California, USA") },
];

const Footer = () => {
  const { props } = usePage<{
    lang: "en" | "ja";
    siteSettings?: SiteSettings;
    footerServices?: NavItem[];
    footerSolutions?: NavItem[];
    footerIndiaDesks?: NavItem[];
  }>();
  const { lang } = props;
  // Empty DB values fall back to defaults; keep intentionally-blank links hidden
  const db = props.siteSettings ?? ({} as SiteSettings);
  const s: SiteSettings = { ...DEFAULTS, ...Object.fromEntries(Object.entries(db).filter(([, v]) => v !== null && v !== undefined)) } as SiteSettings;

  const services   = props.footerServices   ?? [];
  const solutions  = props.footerSolutions  ?? [];
  const indiaDesks = props.footerIndiaDesks ?? [];

  const t  = (en?: string | null, ja?: string | null) => (lang === "ja" ? ja || en : en) || "";

  const logoSrc  = s.logo_image ? `/storage/${s.logo_image}` : "/image/logo.png";
  const badgeCaption = t(s.footer_badge_caption, s.footer_badge_caption_ja) ||
    (lang === "ja" ? "革新・卓越・信頼の歴史" : "Years of Innovation, Excellence & Trust");

  const companyLinks = [1, 2, 3, 4, 5].map((n) => ({ name: t(s[`fc${n}_en`], s[`fc${n}_ja`]), path: s[`fc${n}_href`] })).filter((l) => l.path && l.name);
  const resourceLinks = [1, 2, 3, 4].map((n) => ({ name: t(s[`fr${n}_en`], s[`fr${n}_ja`]), path: s[`fr${n}_href`] })).filter((l) => l.path && l.name);

  const offices = [1, 2, 3].map((n, i) => ({
    label: t(s[`fo${n}_label`], s[`fo${n}_label_ja`]) || t(DEFAULT_OFFICES[i].label, DEFAULT_OFFICES[i].label_ja),
    place: t(s[`fo${n}_place`], s[`fo${n}_place_ja`]) || t(DEFAULT_OFFICES[i].place, DEFAULT_OFFICES[i].place_ja),
    url:   s[`fo${n}_url`] || DEFAULT_OFFICES[i].url,
  }));

  const phone = s.footer_phone || "+91 7259219716";
  const email = s.footer_email || "info@indosakura.com";
  const ctaLabel = t(s.contact_label_en, s.contact_label_ja) || "Discuss Your Project";
  const ctaHref  = s.contact_href || "/contact";

  const socialIcons = [
    { url: s.social_linkedin,  icon: <Linkedin className="w-4 h-4" />,  label: "LinkedIn"  },
    { url: s.social_youtube,   icon: <Youtube className="w-4 h-4" />,   label: "YouTube"   },
    { url: s.social_x,         icon: <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" className="w-4 h-4 fill-current"><path d="M18.244 2H21.5l-7.49 8.56L22.5 22h-6.8l-5.35-7.01L4.5 22H1.24l8.04-9.19L1.5 2h6.97l4.84 6.29L18.244 2z" /></svg>, label: "X" },
    { url: s.social_facebook,  icon: <Facebook className="w-4 h-4" />,  label: "Facebook"  },
    { url: s.social_instagram, icon: <Instagram className="w-4 h-4" />, label: "Instagram" },
  ].filter((i) => i.url);

  const headingClass = "font-bold text-primary text-base lg:text-lg mb-4";
  const linkClass    = "text-sm text-gray-800 hover:text-primary transition-colors";

  const Col = ({ title, children }: { title: string; children: React.ReactNode }) => (
    <div>
      <h4 className={headingClass}>{title}</h4>
      <ul className="space-y-2.5">{children}</ul>
    </div>
  );

  return (
    <footer className="relative overflow-hidden bg-[#FFF3F7] text-gray-900">
      {/* soft sakura petals */}
      <div aria-hidden className="pointer-events-none absolute -top-16 -right-16 w-64 h-64 rounded-[60%_40%_60%_40%] bg-white/40 rotate-12 blur-[2px]" />
      <div aria-hidden className="pointer-events-none absolute top-10 -right-24 w-52 h-52 rounded-[40%_60%_40%_60%] bg-white/30 -rotate-12" />

      <div className="container relative pt-10 pb-8">
        {/* ── TOP: brand · link columns · badge ── */}
        <div className="grid gap-10 lg:grid-cols-[250px_1fr_190px] lg:gap-0">
          {/* Brand */}
          <div className="lg:pr-8">
            <Link href="/" className="inline-block">
              <img src={logoSrc} alt="Indo-Sakura" className="h-24 w-auto object-contain mix-blend-multiply" />
            </Link>
            <p className="mt-5 text-sm leading-relaxed text-gray-800 whitespace-pre-line">
              {t(s.footer_tagline_en, s.footer_tagline_ja)}
            </p>
            {socialIcons.length > 0 && (
              <div className="mt-6 flex flex-wrap gap-2">
                {socialIcons.map(({ url, icon, label }) => (
                  <a key={label} href={url} target="_blank" rel="noopener noreferrer" aria-label={label}
                    className="w-9 h-9 rounded-lg border-2 border-primary text-primary flex items-center justify-center hover:bg-primary hover:text-white transition-colors">
                    {icon}
                  </a>
                ))}
              </div>
            )}
          </div>

          {/* Link columns */}
          <div className="lg:border-l lg:border-r border-pink-300/70 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-3 xl:grid-cols-5 gap-x-6 gap-y-8">
              <Col title={t(s.footer_company_heading_en, s.footer_company_heading_ja)}>
                {companyLinks.map((i) => <li key={i.path + i.name}><Link href={i.path} className={linkClass}>{i.name}</Link></li>)}
              </Col>
              <Col title={t(s.footer_services_heading_en, s.footer_services_heading_ja)}>
                {services.map((i) => <li key={i.slug}><Link href={`/services/${i.slug}`} className={linkClass}>{t(i.title, i.title_ja)}</Link></li>)}
              </Col>
              <Col title={t(s.footer_solutions_heading_en, s.footer_solutions_heading_ja)}>
                {solutions.map((i) => <li key={i.slug}><Link href={`/solutions/${i.slug}`} className={linkClass}>{t(i.title, i.title_ja)}</Link></li>)}
              </Col>
              {indiaDesks.length > 0 && (
                <Col title={t(s.footer_india_desks_heading_en, s.footer_india_desks_heading_ja)}>
                  {indiaDesks.map((i) => <li key={i.slug}><Link href={`/india-desks/${i.slug}`} className={linkClass}>{t(i.title, i.title_ja)}</Link></li>)}
                </Col>
              )}
              <Col title={t(s.footer_resources_heading_en, s.footer_resources_heading_ja)}>
                {resourceLinks.map((i) => <li key={i.path + i.name}><Link href={i.path} className={linkClass}>{i.name}</Link></li>)}
              </Col>
            </div>
          </div>

          {/* Years badge (image already contains the caption) */}
          <div className="flex flex-col items-center text-center lg:pl-6">
            {s.footer_logo_image ? (
              <>
                <img src={`/storage/${s.footer_logo_image}`} alt={badgeCaption} className="w-32 object-contain" />
                <p className="mt-3 text-sm font-bold text-primary leading-snug max-w-[11rem]">{badgeCaption}</p>
              </>
            ) : (
              <img src="/image/years-badge.png" alt={badgeCaption}
                className="w-40 h-auto object-contain mix-blend-multiply" />
            )}
          </div>
        </div>

        {/* ── OFFICES / CONTACT ROW ── */}
        <div className="mt-8 pt-6 border-t border-pink-300/70 grid gap-6 lg:grid-cols-[1fr_1fr_1fr_1.25fr_auto] items-center">
          {offices.map((o, i) => (
            <div key={i} className="flex items-start gap-3 lg:border-r border-pink-300/70 lg:pr-4">
              <MapPin className="w-7 h-7 text-primary shrink-0 mt-0.5" />
              <div>
                <p className="font-bold text-sm text-primary leading-tight">{o.label}</p>
                <a href={o.url} target="_blank" rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1.5 text-sm text-gray-900 underline underline-offset-2 hover:text-primary">
                  {o.place} <ExternalLink className="w-3.5 h-3.5" />
                </a>
              </div>
            </div>
          ))}

          <div className="space-y-2 lg:border-r border-pink-300/70 lg:pr-4">
            <a href={`tel:${phone.replace(/[^+\d]/g, "")}`} className="flex items-center gap-3 font-bold text-sm hover:text-primary">
              <Phone className="w-5 h-5 text-primary" /> {phone}
            </a>
            <a href={`mailto:${email}`} className="flex items-center gap-3 font-bold text-sm hover:text-primary">
              <Mail className="w-5 h-5 text-primary" /> {email}
            </a>
          </div>

          <Link href={ctaHref}
            className="inline-flex items-center justify-center gap-2 whitespace-nowrap rounded-lg bg-gradient-to-r from-[#d81b6a] to-[#a00e4e] px-6 py-4 text-sm font-semibold text-white shadow-md hover:opacity-90 transition">
            <Mail className="w-5 h-5" /> {ctaLabel} <ArrowRight className="w-4 h-4" />
          </Link>
        </div>
      </div>

      {/* ── BOTTOM WAVE BAR ── */}
      <div className="relative">
        <svg viewBox="0 0 1440 48" preserveAspectRatio="none" className="block w-full h-8 sm:h-10" aria-hidden>
          <defs>
            <linearGradient id="footerWave" x1="0" x2="1" y1="0" y2="0">
              <stop offset="0" stopColor="#c2185b" />
              <stop offset="1" stopColor="#8f0c45" />
            </linearGradient>
          </defs>
          <path d="M0,34 C240,6 520,2 760,22 C1020,44 1240,30 1440,10 L1440,48 L0,48 Z" fill="url(#footerWave)" />
        </svg>
        <div className="bg-gradient-to-r from-[#c2185b] to-[#8f0c45] text-white">
          <div className="container py-4 flex flex-col sm:flex-row items-center justify-between gap-3 text-sm">
            <p>{t(s.footer_copyright_en, s.footer_copyright_ja)}</p>
            <div className="flex items-center divide-x divide-white/40">
              <Link href="/sitemap" className="pr-4 hover:underline">{t(s.footer_sitemap_en, s.footer_sitemap_ja)}</Link>
              <Link href="/corporate/policy" className="px-4 hover:underline">{lang === "ja" ? "プライバシーポリシー" : "Privacy Policy"}</Link>
              <Link href="/usage" className="pl-4 hover:underline">{lang === "ja" ? "利用規約" : "Terms of Service"}</Link>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
};

export default Footer;
 