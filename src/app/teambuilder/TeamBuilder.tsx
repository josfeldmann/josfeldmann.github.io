"use client";

import { useCallback, useEffect, useLayoutEffect, useMemo, useRef, useState } from "react";
import { Monster } from "../components/data/Monster";
import { MonsterDatabase } from "../components/data/MonsterDatabase";
import { MonsterType } from "../components/data/MonsterType";
import MonsterBadge from "../components/ui/MonsterBadge";

/* ------------------------------------------------------------------ */
/* Constants & helpers                                                 */
/* ------------------------------------------------------------------ */

const TEAM_SIZE = 6;
const COLUMNS = 3;
const GAP = 16;
/** Rainbow teams are built greedily, so retry a few times to find a full one. */
const RAINBOW_ATTEMPTS = 300;

type Slot = string | null; // monsterKey or empty

const outlinedText =
  "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000";

const typeButtonStyle = (t: MonsterType): React.CSSProperties => ({
  minWidth: 64,
  padding: "4px 8px",
  borderRadius: 3,
  border: "1px solid #000",
  backgroundColor: "#" + t.color,
  color: "white",
  fontSize: 13,
  textShadow: outlinedText,
  cursor: "pointer",
});

const controlStyle: React.CSSProperties = {
  padding: "6px 10px",
  border: "1px solid #999",
  borderRadius: 4,
  fontSize: 14,
  background: "white",
  color: "#171717",
};

function randomItem<T>(arr: T[]): T {
  return arr[Math.floor(Math.random() * arr.length)];
}

type GenerateOptions = { allowDuplicates: boolean; rainbow: boolean };

/**
 * Fills every unlocked slot from `pool`. Locked monsters stay put and count
 * toward the duplicate and rainbow (unique type) checks.
 * Returns the best team found; unfillable slots are left empty.
 */
function generateTeam(
  current: Slot[],
  locked: boolean[],
  pool: Monster[],
  db: MonsterDatabase,
  { allowDuplicates, rainbow }: GenerateOptions
): Slot[] {
  const attempts = rainbow ? RAINBOW_ATTEMPTS : 1;
  let best: Slot[] = [];
  let bestFilled = -1;

  for (let attempt = 0; attempt < attempts; attempt++) {
    const team: Slot[] = current.map((key, i) => (locked[i] ? key : null));
    const usedKeys = new Set<string>();
    const usedTypes = new Set<string>();
    const add = (key: string) => {
      usedKeys.add(key);
      db.getMonster(key).monsterType.forEach((t) => usedTypes.add(t));
    };
    team.forEach((key) => key && add(key));

    for (let i = 0; i < TEAM_SIZE; i++) {
      if (locked[i]) continue;
      const candidates = pool.filter(
        (m) =>
          (allowDuplicates || !usedKeys.has(m.monsterKey)) &&
          (!rainbow || m.monsterType.every((t) => !usedTypes.has(t)))
      );
      if (candidates.length === 0) continue;
      const pick = randomItem(candidates).monsterKey;
      team[i] = pick;
      add(pick);
    }

    const filled = team.filter(Boolean).length;
    if (filled > bestFilled) {
      best = team;
      bestFilled = filled;
    }
    if (filled === TEAM_SIZE) break;
  }
  return best;
}

/* ---- Share the team through the URL hash (#team=a,b,-,c,...) ---- */

function readTeamFromHash(db: MonsterDatabase): Slot[] | null {
  const match = window.location.hash.match(/team=([^&]*)/);
  if (!match) return null;
  const keys = decodeURIComponent(match[1]).split(",");
  const valid = new Set(db.getMonsterKeys());
  return Array.from({ length: TEAM_SIZE }, (_, i) =>
    keys[i] && valid.has(keys[i]) ? keys[i] : null
  );
}

function writeTeamToHash(team: Slot[]) {
  const value = team.map((k) => k ?? "-").join(",");
  window.history.replaceState(null, "", `#team=${encodeURIComponent(value)}`);
}

/** Scales slots so 3 badges always fit across the container (max scale 2). */
function useSlotScale() {
  const ref = useRef<HTMLDivElement>(null);
  const [scale, setScale] = useState(2);
  useLayoutEffect(() => {
    const el = ref.current;
    if (!el) return;
    const update = () => {
      const width = el.clientWidth;
      setScale(Math.min(2, (width - GAP * (COLUMNS - 1)) / COLUMNS / 96));
    };
    update();
    const observer = new ResizeObserver(update);
    observer.observe(el);
    return () => observer.disconnect();
  }, []);
  return { ref, scale };
}

/* ------------------------------------------------------------------ */
/* Small UI pieces                                                     */
/* ------------------------------------------------------------------ */

function Toggle({
  label,
  checked,
  onChange,
}: {
  label: string;
  checked: boolean;
  onChange: (v: boolean) => void;
}) {
  return (
    <label
      style={{
        display: "inline-flex",
        alignItems: "center",
        gap: 6,
        cursor: "pointer",
        userSelect: "none",
        fontSize: 14,
      }}
    >
      <input
        type="checkbox"
        checked={checked}
        onChange={(e) => onChange(e.target.checked)}
        style={{ width: 16, height: 16, cursor: "pointer" }}
      />
      {label}
    </label>
  );
}

function LockIcon({ locked }: { locked: boolean }) {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" aria-hidden>
      <rect x="4" y="11" width="16" height="10" rx="2" fill={locked ? "currentColor" : "none"} />
      {locked ? <path d="M8 11V7a4 4 0 0 1 8 0v4" /> : <path d="M8 11V7a4 4 0 0 1 7.5-2" />}
    </svg>
  );
}

function TypeChip({ type }: { type: MonsterType }) {
  return (
    <span
      style={{
        ...typeButtonStyle(type),
        minWidth: 52,
        padding: "1px 6px",
        fontSize: 11,
        cursor: "default",
        display: "inline-block",
        textAlign: "center",
      }}
    >
      {type.name}
    </span>
  );
}

/**
 * MonsterBadge renders a link to the monster's page. Inside the builder we
 * want clicks to select instead, so swallow the navigation in capture phase.
 */
function ClickableBadge({
  monster,
  scale,
  onClick,
}: {
  monster: Monster;
  scale: number;
  onClick: () => void;
}) {
  return (
    <div
      onClickCapture={(e) => {
        e.preventDefault();
        e.stopPropagation();
        onClick();
      }}
      style={{ cursor: "pointer" }}
    >
      <MonsterBadge data={monster} scale={scale} />
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Team slot                                                           */
/* ------------------------------------------------------------------ */

function TeamSlot({
  index,
  monster,
  locked,
  scale,
  db,
  onOpen,
  onToggleLock,
}: {
  index: number;
  monster: Monster | null;
  locked: boolean;
  scale: number;
  db: MonsterDatabase;
  onOpen: () => void;
  onToggleLock: () => void;
}) {
  const size = 96 * scale;
  return (
    <div style={{ display: "flex", flexDirection: "column", alignItems: "center", gap: 6 }}>
      <div
        style={{
          position: "relative",
          width: size,
          height: size,
          borderRadius: 20 * scale,
          boxShadow: locked ? "0 0 0 3px #f0b400" : "none",
        }}
      >
        {monster ? (
          <ClickableBadge monster={monster} scale={scale} onClick={onOpen} />
        ) : (
          <button
            type="button"
            onClick={onOpen}
            aria-label={`Choose a Novamon for slot ${index + 1}`}
            style={{
              width: size,
              height: size,
              borderRadius: 20 * scale,
              border: "2px dashed #999",
              background: "rgba(0,0,0,0.03)",
              color: "#777",
              display: "flex",
              flexDirection: "column",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
            }}
          >
            <span style={{ fontSize: 24 * scale, lineHeight: 1 }}>+</span>
            <span style={{ fontSize: 13 }}>Slot {index + 1}</span>
          </button>
        )}

        {monster && (
          <button
            type="button"
            onClick={onToggleLock}
            aria-pressed={locked}
            aria-label={locked ? `Unlock ${monster.monsterName}` : `Lock ${monster.monsterName}`}
            title={locked ? "Locked: presets won't replace this slot" : "Lock this slot"}
            style={{
              position: "absolute",
              top: 4 * scale,
              right: 4 * scale,
              zIndex: 3,
              width: 30,
              height: 30,
              borderRadius: "50%",
              border: "1px solid #000",
              background: locked ? "#f0b400" : "rgba(255,255,255,0.85)",
              color: "#000",
              display: "flex",
              alignItems: "center",
              justifyContent: "center",
              cursor: "pointer",
              padding: 0,
            }}
          >
            <LockIcon locked={locked} />
          </button>
        )}
      </div>

      {/* Footer: types + page link (fixed height keeps the grid even) */}
      <div style={{ minHeight: 44, textAlign: "center" }}>
        {monster && (
          <>
            <div style={{ display: "flex", gap: 4, justifyContent: "center", flexWrap: "wrap" }}>
              {monster.monsterType.map((t) => (
                <TypeChip key={t} type={db.getMonsterType(t)} />
              ))}
            </div>
            <a href={`/monsters/${monster.monsterKey}.html`} style={{ fontSize: 13 }}>
              View page
            </a>
          </>
        )}
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Weakness chart                                                      */
/* ------------------------------------------------------------------ */

type WeaknessRow = {
  type: MonsterType;
  /** Team members taking > 1× damage from this type, with their multiplier. */
  weak: { monster: Monster; multiplier: number }[];
};

function TeamWeaknessChart({ team, db }: { team: Slot[]; db: MonsterDatabase }) {
  const [active, setActive] = useState<string | null>(null);
  const members = team.filter(Boolean).map((k) => db.getMonster(k as string));

  const rows: WeaknessRow[] = useMemo(() => {
    const typeOrder = db.getAllTypes();
    return typeOrder
      .map((type) => ({
        type,
        weak: members.flatMap((monster) => {
          const r = monster.resistances.find((x) => x.type === type.key);
          return r && r.resistance > 1 ? [{ monster, multiplier: r.resistance }] : [];
        }),
      }))
      // Most-shared weaknesses first; ties keep the game's type order.
      .sort((a, b) => b.weak.length - a.weak.length);
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [db, team]);

  const ticks = Array.from({ length: TEAM_SIZE + 1 }, (_, i) => i);
  const LABEL_W = 92;
  const VALUE_W = 64;

  return (
    <div
      style={{
        padding: 16,
        border: "1px solid #ccc",
        borderRadius: 8,
        marginBottom: 16,
      }}
    >
      <h5 style={{ marginBottom: 2 }}>Team Weaknesses</h5>
      <p style={{ fontSize: 13, color: "#555", marginBottom: 12 }}>
        How many of your {members.length} Novamon take extra damage from each type. Hover or tap a row to see who.
      </p>

      {members.length === 0 ? (
        <p style={{ fontSize: 14, color: "#555", margin: 0 }}>Add Novamon to your team to see its weaknesses.</p>
      ) : (
        <div role="table" aria-label="Number of team members weak to each type">
          {rows.map(({ type, weak }) => {
            const count = weak.length;
            const quad = weak.filter((w) => w.multiplier >= 4).length;
            const isActive = active === type.key;
            return (
              <div key={type.key} role="row">
                <div
                  onMouseEnter={() => setActive(type.key)}
                  onMouseLeave={() => setActive(null)}
                  onClick={() => setActive(isActive ? null : type.key)}
                  style={{
                    display: "flex",
                    alignItems: "center",
                    gap: 8,
                    padding: "3px 4px",
                    borderRadius: 4,
                    cursor: count ? "pointer" : "default",
                    background: isActive && count ? "rgba(0,0,0,0.05)" : "transparent",
                    opacity: count ? 1 : 0.45,
                  }}
                >
                  <div role="rowheader" style={{ width: LABEL_W, flexShrink: 0, fontSize: 13 }}>
                    {type.name}
                  </div>

                  {/* Track with recessive gridlines at each team member */}
                  <div style={{ position: "relative", flex: 1, height: 18 }}>
                    {ticks.map((t) => (
                      <div
                        key={t}
                        aria-hidden
                        style={{
                          position: "absolute",
                          left: `${(t / TEAM_SIZE) * 100}%`,
                          top: 0,
                          bottom: 0,
                          width: 1,
                          background: t === 0 ? "#999" : "rgba(0,0,0,0.08)",
                        }}
                      />
                    ))}
                    {count > 0 && (
                      <div
                        aria-hidden
                        style={{
                          position: "absolute",
                          left: 0,
                          top: 2,
                          bottom: 2,
                          width: `${(count / TEAM_SIZE) * 100}%`,
                          background: "#" + type.color,
                          borderRadius: "0 4px 4px 0",
                          transition: "width 0.25s",
                        }}
                      />
                    )}
                  </div>

                  <div role="cell" style={{ width: VALUE_W, flexShrink: 0, fontSize: 13, textAlign: "right" }}>
                    <strong>{count}</strong>
                    {quad > 0 && <span style={{ color: "#555" }}> ({quad}× 4)</span>}
                  </div>
                </div>

                {/* Who is weak (hover / tap) */}
                {isActive && count > 0 && (
                  <div
                    style={{
                      display: "flex",
                      flexWrap: "wrap",
                      gap: 6,
                      padding: "4px 4px 8px",
                      marginLeft: LABEL_W + 8,
                      fontSize: 12,
                      color: "#333",
                    }}
                  >
                    {weak.map(({ monster, multiplier }, i) => (
                      <span
                        key={monster.monsterKey + i}
                        style={{ border: "1px solid #ccc", borderRadius: 3, padding: "1px 6px", background: "white" }}
                      >
                        {monster.monsterName} <strong>{multiplier}×</strong>
                      </span>
                    ))}
                  </div>
                )}
              </div>
            );
          })}

          {/* Axis */}
          <div style={{ display: "flex", gap: 8, padding: "2px 4px 0", fontSize: 11, color: "#777" }}>
            <div style={{ width: LABEL_W, flexShrink: 0 }} />
            <div style={{ position: "relative", flex: 1, height: 14 }}>
              {ticks.map((t) => (
                <span
                  key={t}
                  style={{
                    position: "absolute",
                    left: `${(t / TEAM_SIZE) * 100}%`,
                    transform: "translateX(-50%)",
                  }}
                >
                  {t}
                </span>
              ))}
            </div>
            <div style={{ width: VALUE_W, flexShrink: 0 }} />
          </div>
        </div>
      )}
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Picker popup                                                        */
/* ------------------------------------------------------------------ */

function MonsterPicker({
  slotIndex,
  team,
  allowDuplicates,
  initialFinalOnly,
  db,
  onPick,
  onClose,
}: {
  slotIndex: number;
  team: Slot[];
  allowDuplicates: boolean;
  initialFinalOnly: boolean;
  db: MonsterDatabase;
  onPick: (key: string | null) => void;
  onClose: () => void;
}) {
  const [search, setSearch] = useState("");
  const [finalOnly, setFinalOnly] = useState(initialFinalOnly);
  const [typeFilter, setTypeFilter] = useState("");

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    window.addEventListener("keydown", onKey);
    const prevOverflow = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      window.removeEventListener("keydown", onKey);
      document.body.style.overflow = prevOverflow;
    };
  }, [onClose]);

  const current = team[slotIndex];
  const otherKeys = new Set(team.filter((k, i) => k && i !== slotIndex) as string[]);

  const results = useMemo(() => {
    const q = search.trim().toLowerCase();
    return db
      .getAllMonsters()
      .filter(
        (m) =>
          (!q || m.monsterName.toLowerCase().includes(q)) &&
          (!finalOnly || m.isFinalStage) &&
          (!typeFilter || m.monsterType.includes(typeFilter))
      )
      .sort((a, b) => a.monsterID - b.monsterID);
  }, [db, search, finalOnly, typeFilter]);

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-label={`Choose a Novamon for slot ${slotIndex + 1}`}
      onClick={onClose}
      style={{
        position: "fixed",
        inset: 0,
        zIndex: 1050,
        background: "rgba(0,0,0,0.55)",
        display: "flex",
        alignItems: "center",
        justifyContent: "center",
        padding: 16,
      }}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          background: "white",
          color: "#171717",
          borderRadius: 10,
          width: "100%",
          maxWidth: 820,
          maxHeight: "90vh",
          display: "flex",
          flexDirection: "column",
          overflow: "hidden",
          boxShadow: "0 10px 40px rgba(0,0,0,0.4)",
        }}
      >
        {/* Header */}
        <div style={{ padding: 16, borderBottom: "1px solid #ddd", display: "flex", flexDirection: "column", gap: 10 }}>
          <div style={{ display: "flex", alignItems: "center", gap: 8 }}>
            <h5 style={{ margin: 0, flex: 1 }}>Choose a Novamon for slot {slotIndex + 1}</h5>
            {current && (
              <button type="button" className="btn btn-sm btn-outline-danger" onClick={() => onPick(null)}>
                Clear slot
              </button>
            )}
            <button type="button" className="btn-close" aria-label="Close" onClick={onClose} />
          </div>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 8, alignItems: "center" }}>
            <input
              type="search"
              autoFocus
              placeholder="Search by name…"
              aria-label="Search Novamon by name"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              style={{ ...controlStyle, flex: "1 1 200px", minWidth: 0 }}
            />
            <select
              aria-label="Filter by type"
              value={typeFilter}
              onChange={(e) => setTypeFilter(e.target.value)}
              style={controlStyle}
            >
              <option value="">All types</option>
              {db.getAllTypes().map((t) => (
                <option key={t.key} value={t.key}>
                  {t.name}
                </option>
              ))}
            </select>
            <Toggle label="Final stage only" checked={finalOnly} onChange={setFinalOnly} />
          </div>
        </div>

        {/* Results */}
        <div style={{ overflowY: "auto", padding: 16 }}>
          {results.length === 0 ? (
            <p style={{ textAlign: "center", color: "#555", margin: 24 }}>No Novamon match.</p>
          ) : (
            <div
              style={{
                display: "grid",
                gridTemplateColumns: "repeat(auto-fill, minmax(104px, 1fr))",
                gap: 8,
                justifyItems: "center",
              }}
            >
              {results.map((m) => {
                const taken = !allowDuplicates && otherKeys.has(m.monsterKey);
                const isCurrent = m.monsterKey === current;
                return (
                  <div
                    key={m.monsterKey}
                    title={taken ? "Already on your team" : m.monsterName}
                    style={{
                      opacity: taken ? 0.3 : 1,
                      pointerEvents: taken ? "none" : "auto",
                      borderRadius: 22,
                      boxShadow: isCurrent ? "0 0 0 3px #0d6efd" : "none",
                    }}
                  >
                    <ClickableBadge monster={m} scale={1} onClick={() => onPick(m.monsterKey)} />
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

/* ------------------------------------------------------------------ */
/* Main component                                                      */
/* ------------------------------------------------------------------ */

export default function TeamBuilder() {
  const db = MonsterDatabase.getInstance();

  const [team, setTeam] = useState<Slot[]>(() => Array(TEAM_SIZE).fill(null));
  const [locked, setLocked] = useState<boolean[]>(() => Array(TEAM_SIZE).fill(false));
  const [includeAll, setIncludeAll] = useState(false);
  const [allowDuplicates, setAllowDuplicates] = useState(false);
  const [pickerSlot, setPickerSlot] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const [ready, setReady] = useState(false);

  const { ref: gridRef, scale } = useSlotScale();

  // Types that at least one monster has, for the "Team of X" presets.
  const types = useMemo(() => {
    const present = new Set(db.getAllMonsters().flatMap((m) => m.monsterType));
    return db.getAllTypes().filter((t) => present.has(t.key));
  }, [db]);

  const runPreset = useCallback(
    (label: string, opts: { rainbow?: boolean; type?: string } = {}) => {
      const pool = db
        .getAllMonsters()
        .filter((m) => (includeAll || m.isFinalStage) && (!opts.type || m.monsterType.includes(opts.type)));

      const next = generateTeam(team, locked, pool, db, {
        allowDuplicates,
        rainbow: !!opts.rainbow,
      });
      setTeam(next);

      const filled = next.filter(Boolean).length;
      setMessage(
        filled < TEAM_SIZE
          ? `${label}: only ${filled} of ${TEAM_SIZE} slots could be filled with the current settings. ` +
              `Try ${includeAll ? "" : "including all Novamon, "}${allowDuplicates ? "" : "allowing duplicates, "}or unlocking slots.`
          : null
      );
    },
    [db, team, locked, includeAll, allowDuplicates]
  );

  // On first load: restore a shared team from the URL, else roll a random one.
  useEffect(() => {
    const fromHash = readTeamFromHash(db);
    if (fromHash) {
      setTeam(fromHash);
    } else {
      const pool = db.getAllMonsters().filter((m) => m.isFinalStage);
      setTeam(
        generateTeam(Array(TEAM_SIZE).fill(null), Array(TEAM_SIZE).fill(false), pool, db, {
          allowDuplicates: false,
          rainbow: false,
        })
      );
    }
    setReady(true);
  }, [db]);

  useEffect(() => {
    if (ready) writeTeamToHash(team);
  }, [team, ready]);

  const setSlot = (index: number, key: string | null) => {
    setTeam((prev) => prev.map((k, i) => (i === index ? key : k)));
    if (key === null) setLocked((prev) => prev.map((l, i) => (i === index ? false : l)));
  };

  const toggleLock = (index: number) =>
    setLocked((prev) => prev.map((l, i) => (i === index ? !l : l)));

  const clearUnlocked = () => {
    setTeam((prev) => prev.map((k, i) => (locked[i] ? k : null)));
    setMessage(null);
  };

  const anyLocked = locked.some(Boolean);

  return (
    <div style={{ width: "100%", maxWidth: 640, margin: "0 auto" }}>
      {/* ---------- Team grid ---------- */}
      <div
        ref={gridRef}
        style={{
          display: "grid",
          gridTemplateColumns: `repeat(${COLUMNS}, 1fr)`,
          gap: GAP,
          justifyItems: "center",
          marginBottom: 16,
          visibility: ready ? "visible" : "hidden",
        }}
      >
        {team.map((key, i) => (
          <TeamSlot
            key={i}
            index={i}
            monster={key ? db.getMonster(key) : null}
            locked={locked[i]}
            scale={scale}
            db={db}
            onOpen={() => setPickerSlot(i)}
            onToggleLock={() => toggleLock(i)}
          />
        ))}
      </div>

      {message && (
        <div className="alert alert-warning py-2" role="status" style={{ fontSize: 14 }}>
          {message}
        </div>
      )}

      {/* ---------- Presets ---------- */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          padding: 16,
          border: "1px solid #ccc",
          borderRadius: 8,
          background: "rgba(0,0,0,0.03)",
        }}
      >
        <div style={{ display: "flex", flexWrap: "wrap", gap: 16, alignItems: "center" }}>
          <Toggle label="Include all Novamon (not just final stage)" checked={includeAll} onChange={setIncludeAll} />
          <Toggle label="Allow duplicates" checked={allowDuplicates} onChange={setAllowDuplicates} />
        </div>

        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <button type="button" className="btn btn-primary" onClick={() => runPreset("Random Team")}>
            Random Team
          </button>
          <button
            type="button"
            className="btn btn-primary"
            onClick={() => runPreset("Rainbow Team", { rainbow: true })}
            title="Every Novamon on the team has types no other member shares"
          >
            Rainbow Team
          </button>
          <button type="button" className="btn btn-outline-secondary" onClick={clearUnlocked}>
            Clear unlocked
          </button>
          {anyLocked && (
            <button
              type="button"
              className="btn btn-outline-secondary"
              onClick={() => setLocked(Array(TEAM_SIZE).fill(false))}
            >
              Unlock all
            </button>
          )}
        </div>

        <div>
          <strong style={{ fontSize: 14, display: "block", marginBottom: 6 }}>Team of type</strong>
          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {types.map((t) => (
              <button
                key={t.key}
                type="button"
                onClick={() => runPreset(`${t.name} Team`, { type: t.key })}
                style={typeButtonStyle(t)}
              >
                {t.name}
              </button>
            ))}
          </div>
        </div>

        <p style={{ fontSize: 13, color: "#555", margin: 0 }}>
          Click a slot to choose a Novamon. Lock a slot to keep it when generating; locked Novamon still count toward
          duplicate and rainbow checks. The page URL updates as you build, so you can copy it to share your team.
        </p>
      </div>

      <div style={{ marginTop: 16 }}>
        <TeamWeaknessChart team={team} db={db} />
      </div>

      {pickerSlot !== null && (
        <MonsterPicker
          slotIndex={pickerSlot}
          team={team}
          allowDuplicates={allowDuplicates}
          initialFinalOnly={!includeAll}
          db={db}
          onPick={(key) => {
            setSlot(pickerSlot, key);
            setPickerSlot(null);
          }}
          onClose={() => setPickerSlot(null)}
        />
      )}
    </div>
  );
}
