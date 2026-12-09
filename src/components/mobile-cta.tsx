"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

export function MobileCta({ phone }: { phone: string | null }) {
  const pathname = usePathname();
  if (pathname.startsWith("/anfrage") || pathname.startsWith("/zahlung")) return null;
  return (
    <div className="fixed inset-x-0 bottom-0 z-30 border-t border-sand bg-cream/95 p-3 pb-[max(0.75rem,env(safe-area-inset-bottom))] backdrop-blur sm:hidden">
      <div className="flex gap-2">
        <Link href="/anfrage" className="btn btn-primary flex-1">Angebot anfragen</Link>
        {phone && (
          <a href={`tel:${phone.replace(/[^\d+]/g, "")}`} className="btn btn-secondary" aria-label={`Anrufen: ${phone}`}>
            <svg viewBox="0 0 24 24" className="h-5 w-5" fill="none" stroke="currentColor" strokeWidth="2" aria-hidden="true">
              <path d="M5 4h4l2 5-2.5 1.5a11 11 0 0 0 5 5L15 13l5 2v4a2 2 0 0 1-2 2A16 16 0 0 1 3 6a2 2 0 0 1 2-2" />
            </svg>
          </a>
        )}
      </div>
    </div>
  );
}
