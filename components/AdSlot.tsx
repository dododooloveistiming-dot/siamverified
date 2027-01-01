"use client";
import { useEffect } from "react";
import { AD_SLOTS, type AdSlotName } from "@/lib/ads";

const ADSENSE_CLIENT = process.env.NEXT_PUBLIC_ADSENSE_CLIENT_ID;

// Renders nothing until both the publisher ID and this unit's ID exist. The
// height is reserved up front so a late ad never pushes the text down.
export default function AdSlot({ name, className }: { name: AdSlotName; className?: string }) {
  const unit: string = AD_SLOTS[name];
  const active = !!ADSENSE_CLIENT && /^\d+$/.test(unit);

  useEffect(() => {
    if (!active) return;
    try {
      const w = window as unknown as { adsbygoogle?: unknown[] };
      (w.adsbygoogle = w.adsbygoogle || []).push({});
    } catch {
      /* ad blocker or script not loaded yet */
    }
  }, [active]);

  if (!active) return null;

  return (
    <aside className={`my-8 ${className ?? ""}`}>
      <div className="mb-1 text-center text-xs muted">Advertisements</div>
      <ins
        className="adsbygoogle"
        style={{ display: "block", minHeight: 280 }}
        data-ad-client={ADSENSE_CLIENT}
        data-ad-slot={unit}
        data-ad-format="auto"
        data-full-width-responsive="true"
      />
    </aside>
  );
}
