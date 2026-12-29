import { Link, usePage } from "@inertiajs/react";
import { Globe, ArrowUpRight } from "lucide-react";
import { useState } from "react";
// import { useHeaderHeight } from "@/hooks/useHeaderHeight";

interface SiteSettings {
  logo_image: string | null;
  nav1_en: string; nav1_ja: string; nav1_href: string;
  nav2_en: string; nav2_ja: string; nav2_href: string;
  nav3_en: string; nav3_ja: string; nav3_href: string;
  nav4_en: string; nav4_ja: string; nav4_href: string;
  nav5_en: string; nav5_ja: string; nav5_href: string;
  nav6_en: string; nav6_ja: string; nav6_href: string;
  nav7_en?: string; nav7_ja?: string; nav7_href?: string;
  contact_label_en: string;
  contact_label_ja: string;
  contact_href?: string;
}

// Fallback nav used before DB has any data
const NAV_DEFAULTS: SiteSettings = {
  logo_image: null,
  nav1_en: "Services",   nav1_ja: "サービス",       nav1_href: "/services",
  nav2_en: "Products",   nav2_ja: "ソリューション", nav2_href: "/solutions",
  nav3_en: "Industries", nav3_ja: "対応業界",       nav3_href: "/#industries",
  nav4_en: "India Desk", nav4_ja: "インドデスク",   nav4_href: "/india-desks",
  nav5_en: "Insights",   nav5_ja: "インサイト",     nav5_href: "/blogs",
  nav6_en: "About",      nav6_ja: "企業情報",       nav6_href: "/corporate-info",
  nav7_en: "Careers",    nav7_ja: "採用情報",       nav7_href: "/recruitment",
  contact_label_en: "Discuss Your Project",
  contact_label_ja: "プロジェクトを相談する",
  contact_href: "/contact",
};

/** Inertia <Link> for normal pages, plain <a> for #anchors / external URLs. */
const SmartLink = ({ href, className, onClick, children }: {
  href: string; className?: string; onClick?: () => void; children: React.ReactNode;
}) =>
  href.includes("#") || /^(https?:)?\/\//i.test(href) ? (
    <a href={href} className={className} onClick={onClick}>{children}</a>
  ) : (
    <Link href={href} className={className} onClick={onClick}>{children}</Link>
  );

const Header = () => {
  // 'lang' comes from SetLocale middleware via HandleInertiaRequests — now a
  // pure session value (single domain, indosakura.co.jp retired). The
  // switcher is always shown; clicking it hits /switch-language/{lang}
  // (routes/web.php), which flips the session value and redirects back to
  // the same path.
  const { url, props } = usePage<{ lang: "en" | "ja"; siteSettings?: SiteSettings }>();
  const lang = props.lang;
  const s: SiteSettings = props.siteSettings ?? NAV_DEFAULTS;

  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const switchLang = (next: "en" | "ja") => {
    if (next === lang) return;
    // A full browser navigation (not an Inertia visit) keeps this simple and
    // guarantees the new session language is reflected on the reloaded page.
    // window.location.pathname + search preserves the current page and any
    // query string; the server redirects back to the same path.
    const currentPath = window.location.pathname + window.location.search;
    window.location.href = `/switch-language/${next}?path=${encodeURIComponent(currentPath)}`;
  };

  // Build nav array from CMS
  const navItems = [
    { label_en: s.nav1_en, label_ja: s.nav1_ja, href: s.nav1_href },
    { label_en: s.nav2_en, label_ja: s.nav2_ja, href: s.nav2_href },
    { label_en: s.nav3_en, label_ja: s.nav3_ja, href: s.nav3_href },
    { label_en: s.nav4_en, label_ja: s.nav4_ja, href: s.nav4_href },
    { label_en: s.nav5_en, label_ja: s.nav5_ja, href: s.nav5_href },
    { label_en: s.nav6_en, label_ja: s.nav6_ja, href: s.nav6_href },
    { label_en: s.nav7_en ?? "", label_ja: s.nav7_ja ?? "", href: s.nav7_href ?? "" },
  ].filter((item) => item.href); // skip empty rows

  const logoSrc = s.logo_image ? `/storage/${s.logo_image}` : "/image/logo.png";
  const contactLabel = (lang === "ja" ? s.contact_label_ja : s.contact_label_en) || "Discuss Your Project";
  const contactHref = s.contact_href || "/contact";

  const isActive = (href: string) => {
    if (!href || href.includes("#")) return false;
    if (href === "/") return url === "/";
    if (href === "/corporate-info") return url === "/corporate-info" || url.startsWith("/corporate");
    return url === href || url.startsWith(href + "/");
  };

  const langSwitch = (extra = "") => (
    <div className={`flex items-center gap-1 text-[13px] font-semibold ${extra}`} aria-label="Language switcher">
      <button type="button" onClick={() => switchLang("en")} aria-current={lang === "en"}
        className={`transition-colors ${lang === "en" ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>EN</button>
      <span className="text-muted-foreground">/</span>
      <button type="button" onClick={() => switchLang("ja")} aria-current={lang === "ja"}
        className={`transition-colors ${lang === "ja" ? "text-primary" : "text-muted-foreground hover:text-foreground"}`}>JA</button>
    </div>
  );

  const ctaClass = "inline-flex items-center gap-1.5 whitespace-nowrap rounded-md bg-primary px-5 py-3 text-sm font-semibold text-primary-foreground shadow-sm hover:opacity-90 transition";

  return (
    <header id="site-header" className="sticky top-0 z-50 bg-background border-b border-border w-full">
      <div className="container mx-auto px-4 lg:px-8">

        {/* ── ONE-LINE BAR: logo · nav · EN/JA · button ── */}
        <div className="flex items-center justify-between gap-6 h-20">

          <Link href="/" className="flex items-center flex-shrink-0">
            <img src={logoSrc} alt="Indo-Sakura"
              className="h-12 sm:h-14 w-auto max-w-[150px] object-contain" />
          </Link>

          {/* DESKTOP NAV */}
          <nav className="hidden xl:flex items-center gap-7 flex-1 justify-center">
            {navItems.map((item) => (
              <SmartLink key={item.href} href={item.href}
                className={`whitespace-nowrap text-[15px] font-semibold transition-colors hover:text-primary ${isActive(item.href) ? "text-primary" : "text-foreground"}`}>
                {lang === "ja" ? item.label_ja || item.label_en : item.label_en}
              </SmartLink>
            ))}
          </nav>

          {/* DESKTOP RIGHT: language + button */}
          <div className="hidden xl:flex items-center gap-5 flex-shrink-0">
            {langSwitch()}
            <SmartLink href={contactHref} className={ctaClass}>
              {contactLabel} <ArrowUpRight className="w-4 h-4" />
            </SmartLink>
          </div>

          {/* HAMBURGER (below xl) */}
          <button className="xl:hidden p-2 focus:outline-none flex-shrink-0" onClick={() => setIsMenuOpen(!isMenuOpen)} aria-label="Toggle Menu">
            <div className="w-6 h-5 flex flex-col justify-between">
              <span className={`block h-[2px] w-full bg-foreground transition-all duration-300 ${isMenuOpen ? "rotate-45 translate-y-2" : ""}`} />
              <span className={`block h-[2px] w-full bg-foreground transition-all duration-300 ${isMenuOpen ? "opacity-0" : ""}`} />
              <span className={`block h-[2px] w-full bg-foreground transition-all duration-300 ${isMenuOpen ? "-rotate-45 -translate-y-2" : ""}`} />
            </div>
          </button>
        </div>

        {/* ── MOBILE / TABLET NAV ── */}
        {isMenuOpen && (
          <nav className="xl:hidden py-6 border-t border-border animate-in fade-in slide-in-from-top-4">
            <div className="flex flex-col gap-4">
              {navItems.map((item) => (
                <SmartLink key={item.href} href={item.href} onClick={() => setIsMenuOpen(false)}
                  className={`text-lg font-semibold ${isActive(item.href) ? "text-primary" : "text-foreground"}`}>
                  {lang === "ja" ? item.label_ja || item.label_en : item.label_en}
                </SmartLink>
              ))}
              <hr className="border-border my-2" />
              <div className="flex items-center justify-between gap-4">
                {langSwitch("text-base")}
                <SmartLink href={contactHref} onClick={() => setIsMenuOpen(false)} className={ctaClass}>
                  {contactLabel} <ArrowUpRight className="w-4 h-4" />
                </SmartLink>
              </div>
            </div>
          </nav>
        )}
      </div>
    </header>
  );
};

export default Header;
