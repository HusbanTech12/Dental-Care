"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useState, type MouseEvent } from "react";
import { CLINIC } from "@/lib/clinic";

const HEADER_OFFSET = 76;

const NAV_ITEMS = [
  { label: "Home", href: "/", sectionId: "home" },
  { label: "Gallery", href: "/#gallery", sectionId: "gallery" },
  { label: "About", href: "/#about", sectionId: "about" },
  { label: "Services", href: "/#services", sectionId: "services" },
  { label: "Visit", href: "/#location", sectionId: "location" },
  { label: "Book Appointment", href: "/#book", sectionId: "book", cta: true },
] as const;

function scrollToSection(sectionId: string) {
  if (sectionId === "home") {
    window.scrollTo({ top: 0, behavior: "smooth" });
    window.history.replaceState(null, "", "/");
    return;
  }

  const target = document.getElementById(sectionId);
  if (!target) return;
  const top = target.getBoundingClientRect().top + window.scrollY - HEADER_OFFSET;
  window.scrollTo({ top: Math.max(0, top), behavior: "smooth" });
  window.history.replaceState(null, "", `/#${sectionId}`);
}

export function Navigation() {
  const pathname = usePathname();
  const [isOpen, setIsOpen] = useState(false);
  const [overHero, setOverHero] = useState(pathname === "/");
  const [activeSection, setActiveSection] = useState("home");

  useEffect(() => {
    const update = () => {
      if (pathname !== "/") {
        setOverHero(false);
        return;
      }

      const story = document.getElementById("tour");
      if (!story) {
        setOverHero(window.scrollY < 24);
      } else {
        const storyEnd = story.offsetTop + story.offsetHeight - window.innerHeight;
        setOverHero(window.scrollY < storyEnd - 12);
      }

      const marker = window.scrollY + HEADER_OFFSET + 12;
      let current = "home";
      for (const item of NAV_ITEMS) {
        const node = document.getElementById(item.sectionId);
        if (!node) continue;
        if (node.offsetTop <= marker) current = item.sectionId;
      }
      setActiveSection(current);
    };

    update();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", update);
    return () => {
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", update);
    };
  }, [pathname]);

  useEffect(() => {
    setIsOpen(false);
  }, [pathname]);

  useEffect(() => {
    if (pathname !== "/") return;

    const scrollFromHash = () => {
      const hash = window.location.hash.replace("#", "");
      if (!hash) return;
      window.requestAnimationFrame(() => scrollToSection(hash));
    };

    scrollFromHash();
    window.addEventListener("hashchange", scrollFromHash);
    return () => window.removeEventListener("hashchange", scrollFromHash);
  }, [pathname]);

  useEffect(() => {
    const onResize = () => {
      if (window.innerWidth >= 1024) setIsOpen(false);
    };
    const onKeyDown = (event: KeyboardEvent) => {
      if (event.key === "Escape") setIsOpen(false);
    };
    window.addEventListener("resize", onResize);
    window.addEventListener("keydown", onKeyDown);
    return () => {
      window.removeEventListener("resize", onResize);
      window.removeEventListener("keydown", onKeyDown);
    };
  }, []);

  const handleNavClick = (
    event: MouseEvent<HTMLAnchorElement>,
    sectionId: string,
  ) => {
    if (pathname !== "/") return;
    event.preventDefault();
    setIsOpen(false);
    scrollToSection(sectionId);
    setActiveSection(sectionId);
  };

  return (
    <header
      className={`fixed inset-x-0 top-0 z-50 transition-all duration-300 ${
        overHero
          ? "bg-gradient-to-b from-white/80 to-transparent"
          : "border-b border-white/40 bg-[#f6f3ee]/88 shadow-sm backdrop-blur-xl"
      }`}
    >
      <nav
        className="mx-auto flex h-[4.5rem] w-full max-w-7xl items-center justify-between px-4 sm:px-6 lg:px-8"
        aria-label="Primary"
      >
        <Link
          href="/"
          className="flex items-center gap-3 text-lg font-semibold tracking-tight text-[#0b1c2c]"
          onClick={(event) => handleNavClick(event, "home")}
        >
          <span
            aria-hidden="true"
            className="flex h-10 w-10 items-center justify-center rounded-full bg-[#0f9bb0]/10 text-sm font-bold text-[#0f9bb0]"
          >
            DC
          </span>
          <span className="font-serif text-2xl">{CLINIC.name}</span>
        </Link>

        <ul className="hidden items-center gap-1 lg:flex">
          {NAV_ITEMS.map((item) => {
            const isActive =
              pathname === "/"
                ? activeSection === item.sectionId
                : item.href === "/"
                  ? pathname === "/"
                  : false;

            if ("cta" in item && item.cta) {
              return (
                <li key={item.href} className="ml-3">
                  <Link
                    href={item.href}
                    aria-current={isActive ? "page" : undefined}
                    onClick={(event) => handleNavClick(event, item.sectionId)}
                    className="rounded-full bg-[#0f9bb0] px-4 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-[#0d8799]"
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
                  onClick={(event) => handleNavClick(event, item.sectionId)}
                  className={`rounded-full px-3 py-2 text-sm font-medium transition ${
                    isActive
                      ? "bg-[#0f9bb0]/10 text-[#0b7c8d]"
                      : "text-slate-600 hover:bg-white hover:text-[#0b7c8d]"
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
          className="inline-flex h-10 w-10 items-center justify-center rounded-md border border-slate-200 text-slate-700 lg:hidden"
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
          className="absolute inset-x-0 top-full z-50 border-t border-white/20 bg-[#0b1c2c] px-4 py-3 shadow-md lg:hidden"
        >
          <ul className="flex flex-col gap-1">
            {NAV_ITEMS.map((item) => (
              <li key={item.href}>
                <Link
                  href={item.href}
                  onClick={(event) => handleNavClick(event, item.sectionId)}
                  className={`block rounded-lg px-3 py-2 text-sm font-medium ${
                    "cta" in item && item.cta
                      ? "bg-[#0f9bb0] text-center font-semibold text-white"
                      : "text-white/85 hover:bg-white/10"
                  }`}
                >
                  {item.label}
                </Link>
              </li>
            ))}
          </ul>
        </div>
      )}
    </header>
  );
}

export default Navigation;
