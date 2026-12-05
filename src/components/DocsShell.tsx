"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  languageCodeToSlug,
  type Language,
  type LanguageRecord,
  type SectionRecord,
  type Topic,
} from "@/data/docsData";

const TRACK_CATEGORIES: { id: string; en: string; ar: string; codes: Language[] }[] = [
  { id: "languages", en: "Languages", ar: "اللغات", codes: ["js", "ts", "py", "go", "rs", "sql"] },
  { id: "frontend", en: "Frontend & UI", ar: "الواجهات والأطر", codes: ["react", "next", "tw", "html"] },
];
import { useFocusTrap } from "@/hooks/useFocusTrap";
import { useTheme } from "@/hooks/useTheme";
import { uiCopy, type Locale } from "@/lib/i18n";
import Icon from "./Icon";
import { LanguageBadge, SearchModal, Toast } from "./UI";

export default function DocsShell({
  locale,
  languages,
  sections,
  topics,
  children,
}: {
  locale: Locale;
  languages: LanguageRecord[];
  sections: SectionRecord[];
  topics: Topic[];
  children: ReactNode;
}) {
  const router = useRouter();
  const pathname = usePathname() || `/${locale}`;
  const { theme, toggleTheme } = useTheme();

  const [searchOpen, setSearchOpen] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [langMenuOpen, setLangMenuOpen] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const navDrawerRef = useRef<HTMLElement>(null);
  const langMenuRef = useRef<HTMLDivElement>(null);

  const closeMobileNav = useCallback(() => setMobileOpen(false), []);
  useFocusTrap(navDrawerRef, mobileOpen, closeMobileNav, {
    lockScroll: true,
    returnFocusTo: menuBtnRef,
  });

  useEffect(() => {
    const handler = (event: KeyboardEvent) => {
      if ((event.metaKey || event.ctrlKey) && event.key.toLowerCase() === "k") {
        event.preventDefault();
        setSearchOpen(true);
      }
    };
    window.addEventListener("keydown", handler);
    return () => window.removeEventListener("keydown", handler);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = window.setTimeout(() => setToast(null), 3200);
    return () => window.clearTimeout(timer);
  }, [toast]);

  useEffect(() => {
    if (!langMenuOpen) return;
    const onDown = (e: MouseEvent) => {
      if (langMenuRef.current && !langMenuRef.current.contains(e.target as Node)) {
        setLangMenuOpen(false);
      }
    };
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") setLangMenuOpen(false);
    };
    window.addEventListener("mousedown", onDown);
    window.addEventListener("keydown", onKey);
    return () => {
      window.removeEventListener("mousedown", onDown);
      window.removeEventListener("keydown", onKey);
    };
  }, [langMenuOpen]);

  const navigate = (path: string) => {
    setMobileOpen(false);
    setLangMenuOpen(false);
    router.push(path);
  };

  const switchLocale = (nextLocale: Locale) => {
    const withoutLocale = pathname.replace(/^\/(en|ar)(?=\/|$)/, "") || "";
    navigate(`/${nextLocale}${withoutLocale}`);
  };

  const isArabic = locale === "ar";
  const copy = uiCopy[locale];

  return (
    <div className="app-shell" dir={isArabic ? "rtl" : "ltr"}>
      <a href="#main-content" className="skip-link">
        {copy.skipToContent}
      </a>

      <header className="site-header">
        <button
          type="button"
          className="brand"
          onClick={() => navigate(`/${locale}`)}
          aria-label="Syntax home"
        >
          <span className="brand-mark">&lt;/&gt;</span>
          <span>syntax</span>
        </button>

        <nav className="desktop-nav" aria-label="Main navigation">
          <button
            type="button"
            className={pathname === `/${locale}` || pathname === "/" ? "active" : ""}
            onClick={() => navigate(`/${locale}`)}
          >
            {copy.homeBreadcrumb}
          </button>
          <div ref={langMenuRef} className="nav-dropdown-wrap">
            <button
              type="button"
              aria-haspopup="menu"
              aria-expanded={langMenuOpen}
              className={`nav-dropdown-trigger ${
                languages.some((l) => pathname.startsWith(`/${locale}/${l.slug}`)) ? "active" : ""
              }`}
              onClick={() => setLangMenuOpen((v) => !v)}
            >
              <span>{copy.languagesKicker}</span>
              <Icon name="chevron-down" size={14} />
            </button>
            {langMenuOpen && (
              <div role="menu" aria-label={copy.languagesKicker} className="nav-dropdown-popover wide">
                {TRACK_CATEGORIES.map((cat) => {
                  const items = cat.codes
                    .map((code) => languages.find((l) => l.shortCode === code && l.status === "published"))
                    .filter((l): l is LanguageRecord => Boolean(l));
                  if (items.length === 0) return null;
                  return (
                    <div key={cat.id} className="nav-dropdown-group">
                      <div className="nav-dropdown-heading">{locale === "ar" ? cat.ar : cat.en}</div>
                      {items.map((lang) => {
                        const active = pathname.startsWith(`/${locale}/${lang.slug}`);
                        return (
                          <button
                            key={lang.slug}
                            type="button"
                            role="menuitem"
                            className={`nav-dropdown-item ${active ? "active" : ""}`}
                            onClick={() => navigate(`/${locale}/${lang.slug}`)}
                          >
                            <LanguageBadge language={lang.shortCode} />
                            <span>{lang.name}</span>
                            {active && (
                              <span className="ms-auto inline-flex text-ts">
                                <Icon name="check" size={14} />
                              </span>
                            )}
                          </button>
                        );
                      })}
                    </div>
                  );
                })}
              </div>
            )}
          </div>
          <button
            type="button"
            className={pathname === `/${locale}/playground` ? "active" : ""}
            onClick={() => navigate(`/${locale}/playground`)}
          >
            {copy.playgroundNav}
          </button>
          <button
            type="button"
            className={pathname === `/${locale}/cheatsheets` ? "active" : ""}
            onClick={() => navigate(`/${locale}/cheatsheets`)}
          >
            {copy.cheatSheetsNav}
          </button>
        </nav>

        <div className="header-actions">
          <button
            type="button"
            className="header-search"
            onClick={() => setSearchOpen(true)}
          >
            <Icon name="search" size={16} />
            <span>{isArabic ? "ابحث في التوثيق..." : "Search docs..."}</span>
            <kbd>⌘K</kbd>
          </button>

          <div className="language-switch header-locale-desktop" role="group" aria-label="Interface locale">
            <button
              type="button"
              className={locale === "en" ? "active ts" : ""}
              onClick={() => switchLocale("en")}
            >
              EN
            </button>
            <button
              type="button"
              className={locale === "ar" ? "active ts" : ""}
              onClick={() => switchLocale("ar")}
            >
              AR
            </button>
          </div>

          <button
            type="button"
            className="icon-button header-locale-mobile tablet-locale-toggle"
            onClick={() => switchLocale(locale === "en" ? "ar" : "en")}
            aria-label={`Switch language to ${locale === "en" ? "Arabic" : "English"}`}
          >
            {locale === "en" ? "AR" : "EN"}
          </button>

          <button
            type="button"
            className="icon-button"
            onClick={toggleTheme}
            aria-label={`Use ${theme === "dark" ? "light" : "dark"} theme`}
          >
            <Icon name={theme === "dark" ? "sun" : "moon"} size={18} />
          </button>

          <button
            ref={menuBtnRef}
            type="button"
            className="icon-button mobile-menu"
            onClick={() => setMobileOpen((v) => !v)}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            aria-expanded={mobileOpen}
          >
            <Icon name={mobileOpen ? "x" : "menu"} size={20} />
          </button>
        </div>
      </header>

      {mobileOpen && (
        <div className="drawer-backdrop" onMouseDown={closeMobileNav}>
          <aside
            ref={navDrawerRef}
            className="mobile-drawer"
            onMouseDown={(e) => e.stopPropagation()}
            role="dialog"
            aria-modal="true"
            aria-label="Mobile navigation"
          >
            <div className="drawer-heading">
              <strong>syntax</strong>
              <button type="button" onClick={closeMobileNav} aria-label="Close menu">
                <Icon name="x" size={18} />
              </button>
            </div>

            <button
              type="button"
              className="btn-secondary drawer-search-trigger"
              onClick={() => {
                setMobileOpen(false);
                setSearchOpen(true);
              }}
            >
              <Icon name="search" size={18} />
              <span>{copy.searchPlaceholderHeader}</span>
            </button>

            <nav className="drawer-nav-list">
              <button
                type="button"
                className={`btn-secondary drawer-nav-btn ${pathname === `/${locale}` || pathname === "/" ? "nav-item-active" : ""}`}
                aria-current={pathname === `/${locale}` || pathname === "/" ? "page" : undefined}
                onClick={() => navigate(`/${locale}`)}
              >
                <Icon name="book" size={18} />
                <span>{copy.homeBreadcrumb}</span>
              </button>

              {TRACK_CATEGORIES.map((cat) => {
                const items = cat.codes
                  .map((code) => languages.find((l) => l.shortCode === code && l.status === "published"))
                  .filter((l): l is LanguageRecord => Boolean(l));
                if (items.length === 0) return null;
                return (
                  <div key={cat.id} className="flex flex-col gap-1">
                    <div className="nav-dropdown-heading">{locale === "ar" ? cat.ar : cat.en}</div>
                    {items.map((lang) => {
                      const isActive = pathname.startsWith(`/${locale}/${lang.slug}`);
                      return (
                        <button
                          key={lang.slug}
                          type="button"
                          className={`btn-secondary drawer-nav-btn ${isActive ? "nav-item-active" : ""}`}
                          aria-current={isActive ? "page" : undefined}
                          onClick={() => navigate(`/${locale}/${lang.slug}`)}
                        >
                          <LanguageBadge language={lang.shortCode} />
                          <span>{lang.name}</span>
                        </button>
                      );
                    })}
                  </div>
                );
              })}

              <button
                type="button"
                className={`btn-secondary drawer-nav-btn ${pathname === `/${locale}/playground` ? "nav-item-active" : ""}`}
                aria-current={pathname === `/${locale}/playground` ? "page" : undefined}
                onClick={() => navigate(`/${locale}/playground`)}
              >
                <Icon name="edit" size={18} />
                <span>{copy.playgroundNav}</span>
              </button>
              <button
                type="button"
                className={`btn-secondary drawer-nav-btn ${pathname === `/${locale}/cheatsheets` ? "nav-item-active" : ""}`}
                aria-current={pathname === `/${locale}/cheatsheets` ? "page" : undefined}
                onClick={() => navigate(`/${locale}/cheatsheets`)}
              >
                <Icon name="bookmark" size={18} />
                <span>{copy.cheatSheetsNav}</span>
              </button>
            </nav>

            <div className="drawer-locale-footer">
              <span className="drawer-locale-label">
                {copy.playgroundLanguageLabel}
              </span>
              <div className="language-switch w-full" role="group" aria-label="Interface locale">
                <button
                  type="button"
                  className={`flex-1 ${locale === "en" ? "active ts" : ""}`}
                  onClick={() => switchLocale("en")}
                >
                  English (EN)
                </button>
                <button
                  type="button"
                  className={`flex-1 ${locale === "ar" ? "active ts" : ""}`}
                  onClick={() => switchLocale("ar")}
                >
                  العربية (AR)
                </button>
              </div>
            </div>
          </aside>
        </div>
      )}

      {children}

      <footer className="site-footer">
        <div className="footer-brand-group">
          <button type="button" className="brand" onClick={() => navigate(`/${locale}`)}>
            <span className="brand-mark">&lt;/&gt;</span>
            <span>syntax</span>
          </button>
          <p>{copy.footerTagline}</p>
        </div>
        <div className="footer-links">
          <button type="button" onClick={() => navigate(`/${locale}`)}>{copy.footerHome}</button>
          {languages.map((lang) => (
            <button key={lang.slug} type="button" onClick={() => navigate(`/${locale}/${lang.slug}`)}>
              {lang.name}
            </button>
          ))}
          <button type="button" onClick={() => navigate(`/${locale}/playground`)}>
            {copy.playgroundNav}
          </button>
          <button type="button" onClick={() => navigate(`/${locale}/cheatsheets`)}>
            {copy.cheatSheetsNav}
          </button>
        </div>
        <span className="footer-copy">© 2026 Syntax</span>
      </footer>

      {searchOpen && (
        <SearchModal
          locale={locale}
          topics={topics}
          sections={sections}
          close={() => setSearchOpen(false)}
          navigateToTopic={(topic) =>
            navigate(
              `/${locale}/${languageCodeToSlug[topic.language]}/${topic.sectionSlug}/${topic.slug}`
            )
          }
        />
      )}

      {toast && <Toast message={toast} onDismiss={() => setToast(null)} />}
    </div>
  );
}
