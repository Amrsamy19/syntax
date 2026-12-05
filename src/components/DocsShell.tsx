"use client";

import { usePathname, useRouter } from "next/navigation";
import { useCallback, useEffect, useRef, useState, type ReactNode } from "react";
import {
  languageCodeToSlug,
  type LanguageRecord,
  type SectionRecord,
  type Topic,
} from "@/data/docsData";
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
  const [toast, setToast] = useState<string | null>(null);
  const menuBtnRef = useRef<HTMLButtonElement>(null);
  const navDrawerRef = useRef<HTMLElement>(null);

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

  const navigate = (path: string) => {
    setMobileOpen(false);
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
          {languages
            .filter((l) => l.status === "published")
            .map((lang) => (
              <button
                key={lang.slug}
                type="button"
                className={pathname.startsWith(`/${locale}/${lang.slug}`) ? "active" : ""}
                onClick={() => navigate(`/${locale}/${lang.slug}`)}
              >
                {lang.name}
              </button>
            ))}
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
            className="icon-button header-locale-mobile"
            onClick={() => switchLocale(locale === "en" ? "ar" : "en")}
            aria-label={`Switch language to ${locale === "en" ? "Arabic" : "English"}`}
            style={{ fontFamily: '"JetBrains Mono", monospace', fontSize: "12px", fontWeight: 700 }}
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
              className="btn-secondary"
              style={{
                width: "100%",
                justifyContent: "flex-start",
                marginBottom: "var(--space-16)",
                color: "var(--text-muted)",
              }}
              onClick={() => {
                setMobileOpen(false);
                setSearchOpen(true);
              }}
            >
              <Icon name="search" size={18} />
              <span>{copy.searchPlaceholderHeader}</span>
            </button>

            <nav style={{ display: "flex", flexDirection: "column", gap: "var(--space-8)" }}>
              <button
                type="button"
                className={`btn-secondary ${pathname === `/${locale}` || pathname === "/" ? "nav-item-active" : ""}`}
                aria-current={pathname === `/${locale}` || pathname === "/" ? "page" : undefined}
                style={{ justifyContent: "flex-start" }}
                onClick={() => navigate(`/${locale}`)}
              >
                <Icon name="book" size={18} />
                <span>{copy.homeBreadcrumb}</span>
              </button>

              {languages
                .filter((l) => l.status === "published")
                .map((lang) => {
                  const isActive = pathname.startsWith(`/${locale}/${lang.slug}`);
                  return (
                    <button
                      key={lang.slug}
                      type="button"
                      className={`btn-secondary ${isActive ? "nav-item-active" : ""}`}
                      aria-current={isActive ? "page" : undefined}
                      style={{ justifyContent: "flex-start" }}
                      onClick={() => navigate(`/${locale}/${lang.slug}`)}
                    >
                      <LanguageBadge language={lang.shortCode} />
                      <span>{lang.name}</span>
                    </button>
                  );
                })}

              <button
                type="button"
                className={`btn-secondary ${pathname === `/${locale}/playground` ? "nav-item-active" : ""}`}
                aria-current={pathname === `/${locale}/playground` ? "page" : undefined}
                style={{ justifyContent: "flex-start" }}
                onClick={() => navigate(`/${locale}/playground`)}
              >
                <Icon name="edit" size={18} />
                <span>{copy.playgroundNav}</span>
              </button>
              <button
                type="button"
                className={`btn-secondary ${pathname === `/${locale}/cheatsheets` ? "nav-item-active" : ""}`}
                aria-current={pathname === `/${locale}/cheatsheets` ? "page" : undefined}
                style={{ justifyContent: "flex-start" }}
                onClick={() => navigate(`/${locale}/cheatsheets`)}
              >
                <Icon name="bookmark" size={18} />
                <span>{copy.cheatSheetsNav}</span>
              </button>
            </nav>

            <div
              style={{
                marginTop: "var(--space-24)",
                paddingTop: "var(--space-16)",
                borderTop: "1px solid var(--border)",
                display: "flex",
                flexDirection: "column",
                gap: "var(--space-8)",
              }}
            >
              <span style={{ fontSize: "12px", fontWeight: 600, color: "var(--text-muted)" }}>
                {copy.playgroundLanguageLabel}
              </span>
              <div className="language-switch" style={{ width: "100%" }} role="group" aria-label="Interface locale">
                <button
                  type="button"
                  style={{ flex: 1 }}
                  className={locale === "en" ? "active ts" : ""}
                  onClick={() => switchLocale("en")}
                >
                  English (EN)
                </button>
                <button
                  type="button"
                  style={{ flex: 1 }}
                  className={locale === "ar" ? "active ts" : ""}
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
