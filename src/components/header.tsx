"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { MAIN_NAV } from "./nav";
import { Wordmark } from "./logo";

export function Header({ businessName, phone }: { businessName: string; phone: string | null }) {
  const [open, setOpen] = useState(false);
  const pathname = usePathname();
  const buttonRef = useRef<HTMLButtonElement>(null);
  const navRef = useRef<HTMLElement>(null);
  const [menu, setMenu] = useState<string | null>(null);
  // a menu opened by hovering stays open on the click that usually follows
  const openedByHover = useRef(false);

  useEffect(() => {
    setOpen(false);
    setMenu(null);
  }, [pathname]);
  useEffect(() => {
    if (!menu) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && setMenu(null);
    const onClick = (e: MouseEvent) => !navRef.current?.contains(e.target as Node) && setMenu(null);
    document.addEventListener("keydown", onKey);
    document.addEventListener("click", onClick);
    return () => {
      document.removeEventListener("keydown", onKey);
      document.removeEventListener("click", onClick);
    };
  }, [menu]);
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        setOpen(false);
        buttonRef.current?.focus();
      }
    };
    document.addEventListener("keydown", onKey);
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = "";
    };
  }, [open]);

  return (
    <>
    <header className="sticky top-0 z-40 border-b border-sand/70 bg-cream/92 backdrop-blur supports-[backdrop-filter]:bg-cream/80">
      <a href="#inhalt" className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-3 focus:z-50 focus:rounded-full focus:bg-ink focus:px-4 focus:py-2 focus:text-cream">
        Zum Inhalt springen
      </a>
      <div className="container-page flex h-[4.5rem] items-center justify-between gap-6">
        <Link href="/" className="shrink-0">
          <Wordmark name={businessName} />
        </Link>
        <nav aria-label="Hauptnavigation" className="hidden lg:block" ref={navRef}>
          <ul className="flex items-center gap-1">
            {MAIN_NAV.map((item) => {
              const active = pathname === item.href || item.children?.some((c) => pathname === c.href || pathname.startsWith(`${c.href}/`));
              const linkClass = `rounded-full px-3 py-2 text-[0.95rem] font-medium transition-colors hover:bg-linen ${active ? "text-terracotta" : "text-ink"}`;
              if (!item.children) {
                return (
                  <li key={item.label}>
                    <Link href={item.href} aria-current={pathname === item.href ? "page" : undefined} className={linkClass}>
                      {item.label}
                    </Link>
                  </li>
                );
              }
              const isOpen = menu === item.label;
              return (
                <li key={item.label} className="relative" onMouseEnter={() => {
                    openedByHover.current = true;
                    setMenu(item.label);
                  }}
                  onMouseLeave={() => setMenu(null)}>
                  <button
                    type="button"
                    aria-expanded={isOpen}
                    aria-controls={`menu-${item.label}`}
                    onClick={() => {
                      const pinned = isOpen && openedByHover.current;
                      openedByHover.current = false;
                      setMenu(isOpen && !pinned ? null : item.label);
                    }}
                    className={`inline-flex items-center gap-1 ${linkClass}`}
                  >
                    {item.label}
                    <svg viewBox="0 0 24 24" className={`h-4 w-4 transition-transform ${isOpen ? "rotate-180" : ""}`} fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true"><path d="m6 9 6 6 6-6" /></svg>
                  </button>
                  {isOpen && (
                    <div id={`menu-${item.label}`} className="absolute left-0 top-full z-50 pt-2">
                      <ul className="w-64 rounded-2xl bg-white p-2 shadow-[0_20px_50px_rgba(43,33,25,0.18)] ring-1 ring-sand">
                        {item.children.map((c) => (
                          <li key={c.href}>
                            <Link
                              href={c.href}
                              aria-current={pathname === c.href ? "page" : undefined}
                              className={`block rounded-xl px-3.5 py-2.5 hover:bg-linen ${pathname === c.href ? "font-semibold text-terracotta" : "text-ink"}`}
                            >
                              {c.label}
                            </Link>
                          </li>
                        ))}
                      </ul>
                    </div>
                  )}
                </li>
              );
            })}
          </ul>
        </nav>
        <div className="flex items-center gap-2">
          <Link href="/anfrage" className="btn btn-primary hidden !min-h-11 !py-2.5 sm:inline-flex">
            Angebot anfragen
          </Link>
          <button
            ref={buttonRef}
            type="button"
            className="inline-flex h-11 w-11 items-center justify-center rounded-full hover:bg-linen lg:hidden"
            aria-expanded={open}
            aria-controls="mobile-menu"
            aria-label={open ? "Menü schließen" : "Menü öffnen"}
            onClick={() => setOpen((v) => !v)}
          >
            <svg viewBox="0 0 24 24" className="h-6 w-6" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" aria-hidden="true">
              {open ? <path d="M6 6l12 12M18 6L6 18" /> : <path d="M4 7h16M4 12h16M4 17h16" />}
            </svg>
          </button>
        </div>
      </div>
    </header>
      {open && (
        <div id="mobile-menu" className="fixed inset-x-0 top-[4.5rem] bottom-0 z-40 overflow-y-auto bg-cream lg:hidden">
          <nav aria-label="Mobile Navigation" className="container-page py-6">
            <ul className="divide-y divide-sand">
              {[{ href: "/", label: "Startseite" }, ...MAIN_NAV, { href: "/faq", label: "Häufige Fragen" }, { href: "/kontakt", label: "Kontakt" }].map((item) =>
                "children" in item && item.children ? (
                  <li key={item.label} className="py-4">
                    <p className="font-display text-2xl">{item.label}</p>
                    <ul className="mt-2 grid grid-cols-2 gap-x-4">
                      {item.children.map((c) => (
                        <li key={c.href}>
                          <Link href={c.href} aria-current={pathname === c.href ? "page" : undefined} className="block py-2 text-ink-soft hover:text-terracotta">
                            {c.label}
                          </Link>
                        </li>
                      ))}
                    </ul>
                  </li>
                ) : (
                  <li key={item.label}>
                    <Link
                      href={item.href}
                      aria-current={pathname === item.href ? "page" : undefined}
                      className="flex items-center justify-between py-4 font-display text-2xl"
                    >
                      {item.label}
                      <span aria-hidden="true" className="text-terracotta">→</span>
                    </Link>
                  </li>
                ),
              )}
            </ul>
            <div className="mt-8 grid gap-3">
              <Link href="/anfrage" className="btn btn-primary w-full">Angebot anfragen</Link>
              {phone && (
                <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="btn btn-secondary w-full">
                  Anrufen: {phone}
                </a>
              )}
            </div>
          </nav>
        </div>
      )}
    </>
  );
}
