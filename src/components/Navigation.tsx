"use client";

import Link from "next/link";
import { useEffect, useMemo, useRef, useState } from "react";

export type NavigationProps = {
  sections: string[];
};

type NavItem = {
  label: string;
  sectionId: string;
  href: string;
  cta?: boolean;
};

const HEADER_OFFSET = 80;

const NAV_CATALOG: NavItem[] = [
  { label: "Home", sectionId: "home", href: "/#home" },
  { label: "Videos", sectionId: "videos", href: "/#videos" },
  { label: "Gallery", sectionId: "gallery", href: "/#gallery" },
  { label: "About Us", sectionId: "about", href: "/#about" },
  { label: "Services", sectionId: "services", href: "/#services" },
  {
    label: "Book Appointment",
    sectionId: "book",
    href: "/#book",
    cta: true,
  },
];

function getSectionTop(sectionId: string) {
  const target = document.getElementById(sectionId);
  if (!target) return null;
  return target.getBoundingClientRect().top + window.scrollY;
}

function resolveActiveSection(sectionIds: string[]) {
  if (sectionIds.length === 0) return "home";

  const scrollMarker = window.scrollY + HEADER_OFFSET + 12;
  let current = sectionIds[0];

  for (const sectionId of sectionIds) {
    const top = getSectionTop(sectionId);
    if (top === null) continue;
    if (top <= scrollMarker) {
      current = sectionId;
    }
  }

  const nearPageBottom =
    window.innerHeight + window.scrollY >= document.documentElement.scrollHeight - 8;
  if (nearPageBottom) {
    return sectionIds[sectionIds.length - 1];
  }

  // Home wraps the first video, so keep Home active only at the very top.
  if (sectionIds.includes("home") && window.scrollY < 32) {
    return "home";
  }

  return current;
}

export function Navigation({ sections }: NavigationProps) {
  const navItems = useMemo(() => {
    const allowed = new Set(sections);
    return NAV_CATALOG.filter((item) => allowed.has(item.sectionId));
  }, [sections]);

  const spySectionIds = useMemo(() => {
    const ids = navItems.map((item) => item.sectionId);
    return ids.length > 0 ? ids : sections;
  }, [navItems, sections]);

  const [isOpen, setIsOpen] = useState(false);
  const [activeSection, setActiveSection] = useState(
    spySectionIds[0] ?? "home",
  );
  const [isScrolled, setIsScrolled] = useState(false);
  const lockSpyUntilRef = useRef(0);

  useEffect(() => {
    const updateFromScroll = () => {
      setIsScrolled(window.scrollY > 8);
      if (Date.now() < lockSpyUntilRef.current) return;
      setActiveSection(resolveActiveSection(spySectionIds));
    };

    updateFromScroll();
    window.addEventListener("scroll", updateFromScroll, { passive: true });
    window.addEventListener("resize", updateFromScroll);

    return () => {
      window.removeEventListener("scroll", updateFromScroll);
      window.removeEventListener("resize", updateFromScroll);
    };
  }, [spySectionIds]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) {
        setIsOpen(false);
      }
    };

    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") {
        setIsOpen(false);
      }
    };

    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  useEffect(() => {
    const hash = window.location.hash.replace("#", "");
    if (!hash) return;

    const frame = window.requestAnimationFrame(() => {
      const target = document.getElementById(hash);
      if (!target) return;
      const top =
        target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
      window.scrollTo({ top: Math.max(0, top), behavior: "auto" });
      setActiveSection(hash);
    });

    return () => window.cancelAnimationFrame(frame);
  }, []);

  const scrollToSection = (sectionId: string) => {
    const target = document.getElementById(sectionId);
    if (!target) return;

    let top =
      target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;

    if (sectionId === "home") {
      top = 0;
    }

    // Home and Videos share the first viewport, so nudge Videos into the walkthrough.
    if (sectionId === "videos") {
      top = Math.max(top, 56);
    }

    lockSpyUntilRef.current = Date.now() + 900;
    window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
    window.history.replaceState(null, "", `/#${sectionId}`);
    setActiveSection(sectionId);
  };

  const navigateTo = (sectionId: string) => {
    setIsOpen(false);
    window.requestAnimationFrame(() => {
      scrollToSection(sectionId);
    });
  };

  return (
    <header
      className={`sticky top-0 z-50 border-b backdrop-blur-md transition-shadow ${
        isScrolled
          ? "border-cyan-100/90 bg-white/90 shadow-md"
          : "border-cyan-100/70 bg-white/75 shadow-sm"
      }`}
    >
      <nav
        className="mx-auto flex h-16 w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Primary"
      >
        <Link
          href="/#home"
          className="flex items-center gap-2 text-lg font-semibold tracking-tight text-[#06b6d4]"
          onClick={(event) => {
            event.preventDefault();
            navigateTo("home");
          }}
        >
          <span
            aria-hidden="true"
            className="flex h-9 w-9 items-center justify-center rounded-full bg-cyan-50 text-sm font-bold text-[#06b6d4]"
          >
            DC
          </span>
          Dental Care
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {navItems.map((item) => {
            const isActive = activeSection === item.sectionId;

            if (item.cta) {
              return (
                <li key={item.href} className="ml-2">
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      navigateTo(item.sectionId);
                    }}
                    className="rounded-full bg-[#06b6d4] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-cyan-600 hover:shadow-md focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06b6d4]"
                  >
                    {item.label}
                  </Link>
                </li>
              );
            }

            return (
              <li key={item.href}>
                <Link
                  href={item.href}
                  aria-current={isActive ? "page" : undefined}
                  onClick={(event) => {
                    event.preventDefault();
                    navigateTo(item.sectionId);
                  }}
                  className={`rounded-full px-3 py-2 text-sm font-medium transition focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#06b6d4] ${
                    isActive
                      ? "bg-cyan-50 text-[#0284c7]"
                      : "text-slate-600 hover:bg-slate-50 hover:text-[#0284c7]"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            );
          })}
        </ul>

        <button
          type="button"
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-700 transition hover:bg-slate-50 lg:hidden"
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          onClick={() => setIsOpen((open) => !open)}
        >
          <span className="sr-only">
            {isOpen ? "Close navigation menu" : "Open navigation menu"}
          </span>
          <span className="flex flex-col gap-1.5">
            <span
              className={`h-0.5 w-5 bg-current transition ${isOpen ? "translate-y-2 rotate-45" : ""}`}
            />
            <span
              className={`h-0.5 w-5 bg-current transition ${isOpen ? "opacity-0" : ""}`}
            />
            <span
              className={`h-0.5 w-5 bg-current transition ${isOpen ? "-translate-y-2 -rotate-45" : ""}`}
            />
          </span>
        </button>
      </nav>

      {isOpen && (
        <div
          id="mobile-menu"
          className="absolute inset-x-0 top-full z-50 border-t border-cyan-100 bg-white px-4 py-3 shadow-md lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {navItems.map((item) => {
              const isActive = activeSection === item.sectionId;

              return (
                <li key={item.href}>
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={(event) => {
                      event.preventDefault();
                      navigateTo(item.sectionId);
                    }}
                    className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                      item.cta
                        ? "bg-[#06b6d4] text-center font-semibold text-white transition hover:bg-cyan-600"
                        : isActive
                          ? "bg-cyan-50 text-[#0284c7]"
                          : "text-slate-700 hover:bg-slate-50"
                    }`}
                  >
                    {item.label}
                  </Link>
                </li>
              );
            })}
          </ul>
        </div>
      )}
    </header>
  );
}

export default Navigation;
