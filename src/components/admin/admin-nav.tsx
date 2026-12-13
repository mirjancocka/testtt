"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function AdminNav({ isOwner }: { isOwner: boolean }) {
  const pathname = usePathname();
  const items = [
    { href: "/admin", label: "Übersicht", exact: true },
    { href: "/admin/anfragen", label: "Anfragen" },
    { href: "/admin/dokumente", label: "Angebote & Rechnungen" },
    { href: "/admin/menues", label: "Menüs" },
    ...(isOwner ? [{ href: "/admin/einstellungen", label: "Einstellungen" }, { href: "/admin/benutzer", label: "Benutzer" }] : []),
    { href: "/admin/konto", label: "Mein Konto" },
  ];
  return (
    <nav aria-label="Verwaltung" className="overflow-x-auto px-3 pb-3 lg:px-3 lg:pb-6">
      <ul className="flex gap-1 lg:flex-col">
        {items.map((it) => {
          const active = it.exact ? pathname === it.href : pathname.startsWith(it.href);
          return (
            <li key={it.href}>
              <Link
                href={it.href}
                aria-current={active ? "page" : undefined}
                className={`block whitespace-nowrap rounded-lg px-3 py-2 text-[0.95rem] ${active ? "bg-cream/12 font-semibold text-saffron" : "text-cream/85 hover:bg-cream/8"}`}
              >
                {it.label}
              </Link>
            </li>
          );
        })}
      </ul>
    </nav>
  );
}
