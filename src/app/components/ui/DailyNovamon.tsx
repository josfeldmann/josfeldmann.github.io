"use client";

import { useEffect, useState } from "react";
import { Monster } from "../data/Monster";
import { MonsterDatabase } from "../data/MonsterDatabase";
import MonsterBadge from "./MonsterBadge";

/**
 * Shows a "Novamon of the Day", picked deterministically from the viewer's
 * local date so everyone sees the same monster on the same day.
 *
 * Works on statically exported pages: the date is read in the browser after
 * mount (not at build time), so the pick changes daily without a rebuild.
 */

/** Local calendar date as YYYY-MM-DD. */
function todayKey(date = new Date()): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

/** Small deterministic string hash (FNV-1a) followed by an integer mix. */
function hash(str: string): number {
  let h = 0x811c9dc5;
  for (let i = 0; i < str.length; i++) {
    h ^= str.charCodeAt(i);
    h = Math.imul(h, 0x01000193);
  }
  // Extra mixing so consecutive dates don't map to neighbouring monsters.
  h ^= h >>> 16;
  h = Math.imul(h, 0x45d9f3b);
  h ^= h >>> 16;
  return h >>> 0;
}

function pickMonster(monsters: Monster[], dateKey: string): Monster | null {
  if (monsters.length === 0) return null;
  // Sort so the result doesn't depend on JSON key order.
  const sorted = [...monsters].sort((a, b) => a.monsterID - b.monsterID);
  return sorted[hash(dateKey) % sorted.length];
}

function msUntilMidnight(): number {
  const now = new Date();
  const next = new Date(now.getFullYear(), now.getMonth(), now.getDate() + 1);
  return next.getTime() - now.getTime() + 1000;
}

type DailyNovamonProps = {
  /** MonsterBadge scale (badge is 96 * scale px square). */
  scale?: number;
  title?: string;
};

export default function DailyNovamon({
  scale = 2,
  title = "Novamon of the Day",
}: DailyNovamonProps) {
  // null until mounted, so the static HTML never bakes in the build date.
  const [dateKey, setDateKey] = useState<string | null>(null);

  useEffect(() => {
    setDateKey(todayKey());
    // Roll over automatically if the page is left open past midnight.
    let timer: ReturnType<typeof setTimeout>;
    const schedule = () => {
      timer = setTimeout(() => {
        setDateKey(todayKey());
        schedule();
      }, msUntilMidnight());
    };
    schedule();
    return () => clearTimeout(timer);
  }, []);

  const db = MonsterDatabase.getInstance();
  const monster = dateKey ? pickMonster(db.getAllMonsters(), dateKey) : null;

  return (
    <div
      style={{
        border: "1px solid #dee2e6",
        borderRadius: 8,
        padding: 16,
        textAlign: "center",
      }}
    >
      <h5 style={{ marginBottom: 12 }}>{title}</h5>

      {monster ? (
        <div style={{ display: "flex", justifyContent: "center" }}>
          <MonsterBadge data={monster} scale={scale} />
        </div>
      ) : (
        // Same footprint as the badge, to avoid layout shift.
        <div
          aria-hidden
          style={{ width: 96 * scale, height: 96 * scale, margin: "0 auto" }}
        />
      )}
    </div>
  );
}
