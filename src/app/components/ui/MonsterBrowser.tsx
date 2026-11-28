"use client";

import { useMemo, useState } from "react";
import { Monster } from "../data/Monster";
import { MonsterDatabase } from "../data/MonsterDatabase";
import MonsterBadge from "./MonsterBadge";

/* ------------------------------------------------------------------ */
/* Sorting                                                             */
/* ------------------------------------------------------------------ */

type StatKey = keyof Monster["baseStats"];

type SortField = {
  label: string;
  value: (m: Monster) => number | string;
  /** Direction used when this field is first picked. */
  defaultDir: "asc" | "desc";
};

const statTotal = (m: Monster) =>
  Object.values(m.baseStats).reduce((sum, v) => sum + v, 0);

const stat = (key: StatKey) => (m: Monster) => m.baseStats[key];

const SORT_FIELDS: Record<string, SortField> = {
  id: { label: "Monster ID", value: (m) => m.monsterID, defaultDir: "asc" },
  name: { label: "Name", value: (m) => m.monsterName.toLowerCase(), defaultDir: "asc" },
  total: { label: "Base Stat Total", value: statTotal, defaultDir: "desc" },
  hp: { label: "HP", value: stat("HP"), defaultDir: "desc" },
  attack: { label: "Attack", value: stat("ATTACK"), defaultDir: "desc" },
  defense: { label: "Defense", value: stat("DEFENSE"), defaultDir: "desc" },
  spatk: { label: "Sp. Attack", value: stat("SPECIALATTACK"), defaultDir: "desc" },
  spdef: { label: "Sp. Defense", value: stat("SPECIALDEFENSE"), defaultDir: "desc" },
  speed: { label: "Speed", value: stat("SPEED"), defaultDir: "desc" },
};

type SortKey = keyof typeof SORT_FIELDS;

/* ------------------------------------------------------------------ */
/* Evolution stage                                                     */
/* ------------------------------------------------------------------ */

type StageInfo = { isStarter: boolean; isFullyEvolved: boolean };

const near = (a: number, b: number) => Math.abs(a - b) < 0.5;

/**
 * Works out a monster's place in its evolution line from its evolution
 * graph: an arrow ending on its node means it evolves *from* something
 * (so it is not a starter stage), an arrow starting on its node means it
 * evolves *into* something (so it is not fully evolved).
 * Monsters with no graph, or a single-node graph, don't evolve, so they
 * count as both.
 */
function getStageInfo(m: Monster): StageInfo {
  const graph = m.evolutionGraph;
  const node = graph?.nodes.find((n) => n.key === m.monsterKey);
  if (!graph || !node) return { isStarter: true, isFullyEvolved: true };

  const hasIncoming = graph.arrows.some(
    (a) => near(a.endx, node.x) && near(a.endy, node.y)
  );
  const hasOutgoing = graph.arrows.some(
    (a) => near(a.startx, node.x) && near(a.starty, node.y)
  );
  return { isStarter: !hasIncoming, isFullyEvolved: !hasOutgoing };
}

/* ------------------------------------------------------------------ */
/* Small UI pieces                                                     */
/* ------------------------------------------------------------------ */

const outlinedText =
  "-1px -1px 0 #000, 1px -1px 0 #000, -1px 1px 0 #000, 1px 1px 0 #000";

const controlStyle: React.CSSProperties = {
  padding: "6px 10px",
  border: "1px solid #999",
  borderRadius: 4,
  fontSize: 14,
  background: "white",
  color: "#171717",
};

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

/* ------------------------------------------------------------------ */
/* Component                                                           */
/* ------------------------------------------------------------------ */

type MonsterBrowserProps = {
  /** Defaults to every monster in the database. */
  monsters?: Monster[];
  columns?: number;
};

export default function MonsterBrowser({
  monsters,
  columns = 5,
}: MonsterBrowserProps) {
  const db = MonsterDatabase.getInstance();
  const allMonsters = useMemo(
    () => monsters ?? db.getAllMonsters(),
    [monsters, db]
  );

  // Only offer types that at least one monster in the list actually has.
  const types = useMemo(() => {
    const present = new Set(allMonsters.flatMap((m) => m.monsterType));
    return db.getAllTypes().filter((t) => present.has(t.key));
  }, [allMonsters, db]);

  const stages = useMemo(() => {
    const map = new Map<string, StageInfo>();
    allMonsters.forEach((m) => map.set(m.monsterKey, getStageInfo(m)));
    return map;
  }, [allMonsters]);

  const [search, setSearch] = useState("");
  const [selectedTypes, setSelectedTypes] = useState<string[]>([]);
  const [typeMatch, setTypeMatch] = useState<"any" | "all">("any");
  const [fullyEvolvedOnly, setFullyEvolvedOnly] = useState(false);
  const [starterOnly, setStarterOnly] = useState(false);
  const [sortKey, setSortKey] = useState<SortKey>("id");
  const [sortDir, setSortDir] = useState<"asc" | "desc">("asc");

  const toggleType = (key: string) =>
    setSelectedTypes((prev) =>
      prev.includes(key) ? prev.filter((k) => k !== key) : [...prev, key]
    );

  const changeSort = (key: SortKey) => {
    setSortKey(key);
    setSortDir(SORT_FIELDS[key].defaultDir);
  };

  const resetAll = () => {
    setSearch("");
    setSelectedTypes([]);
    setTypeMatch("any");
    setFullyEvolvedOnly(false);
    setStarterOnly(false);
    setSortKey("id");
    setSortDir("asc");
  };

  const results = useMemo(() => {
    const query = search.trim().toLowerCase();
    const field = SORT_FIELDS[sortKey];
    const dir = sortDir === "asc" ? 1 : -1;

    return allMonsters
      .filter((m) => {
        if (query && !m.monsterName.toLowerCase().includes(query)) return false;

        if (selectedTypes.length > 0) {
          const matches =
            typeMatch === "all"
              ? selectedTypes.every((t) => m.monsterType.includes(t))
              : selectedTypes.some((t) => m.monsterType.includes(t));
          if (!matches) return false;
        }

        const stage = stages.get(m.monsterKey);
        if (fullyEvolvedOnly && !stage?.isFullyEvolved) return false;
        if (starterOnly && !stage?.isStarter) return false;

        return true;
      })
      .sort((a, b) => {
        const va = field.value(a);
        const vb = field.value(b);
        if (va < vb) return -dir;
        if (va > vb) return dir;
        return a.monsterID - b.monsterID; // stable tiebreak
      });
  }, [
    allMonsters,
    stages,
    search,
    selectedTypes,
    typeMatch,
    fullyEvolvedOnly,
    starterOnly,
    sortKey,
    sortDir,
  ]);

  const gap = 16;
  const minColumnWidth = 180;
  const maxWidth = columns * minColumnWidth + (columns - 1) * gap;
  const isFiltered =
    search !== "" ||
    selectedTypes.length > 0 ||
    fullyEvolvedOnly ||
    starterOnly ||
    sortKey !== "id" ||
    sortDir !== "asc";

  return (
    <div style={{ width: "100%", maxWidth, margin: "0 auto" }}>
      {/* ---------- Controls ---------- */}
      <div
        style={{
          display: "flex",
          flexDirection: "column",
          gap: 12,
          padding: 16,
          marginBottom: 16,
          border: "1px solid #ccc",
          borderRadius: 8,
          background: "rgba(0,0,0,0.03)",
        }}
      >
        {/* Search + sort */}
        <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
          <input
            type="search"
            placeholder="Search by name…"
            aria-label="Search monsters by name"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ ...controlStyle, flex: "1 1 220px", minWidth: 0 }}
          />

          <div style={{ display: "flex", gap: 4, flex: "0 1 auto" }}>
            <select
              aria-label="Sort by"
              value={sortKey}
              onChange={(e) => changeSort(e.target.value as SortKey)}
              style={controlStyle}
            >
              {Object.entries(SORT_FIELDS).map(([key, f]) => (
                <option key={key} value={key}>
                  Sort: {f.label}
                </option>
              ))}
            </select>
            <button
              type="button"
              onClick={() => setSortDir((d) => (d === "asc" ? "desc" : "asc"))}
              title={sortDir === "asc" ? "Ascending" : "Descending"}
              aria-label={`Sort direction: ${
                sortDir === "asc" ? "ascending" : "descending"
              }`}
              style={{ ...controlStyle, cursor: "pointer", minWidth: 40 }}
            >
              {sortDir === "asc" ? "▲" : "▼"}
            </button>
          </div>
        </div>

        {/* Type filters */}
        <div>
          <div
            style={{
              display: "flex",
              alignItems: "center",
              gap: 8,
              marginBottom: 6,
              fontSize: 14,
            }}
          >
            <strong>Types</strong>
            <select
              aria-label="Type match mode"
              value={typeMatch}
              onChange={(e) => setTypeMatch(e.target.value as "any" | "all")}
              style={{ ...controlStyle, padding: "2px 6px", fontSize: 13 }}
            >
              <option value="any">Match any</option>
              <option value="all">Match all</option>
            </select>
            {selectedTypes.length > 0 && (
              <button
                type="button"
                onClick={() => setSelectedTypes([])}
                style={{
                  background: "none",
                  border: "none",
                  color: "#0066cc",
                  cursor: "pointer",
                  fontSize: 13,
                  textDecoration: "underline",
                }}
              >
                Clear types
              </button>
            )}
          </div>

          <div style={{ display: "flex", flexWrap: "wrap", gap: 6 }}>
            {types.map((t) => {
              const active = selectedTypes.includes(t.key);
              const dimmed = selectedTypes.length > 0 && !active;
              return (
                <button
                  key={t.key}
                  type="button"
                  aria-pressed={active}
                  onClick={() => toggleType(t.key)}
                  style={{
                    minWidth: 64,
                    padding: "4px 8px",
                    borderRadius: 3,
                    border: active ? "2px solid #000" : "1px solid #000",
                    backgroundColor: "#" + t.color,
                    color: "white",
                    fontSize: 13,
                    textShadow: outlinedText,
                    cursor: "pointer",
                    opacity: dimmed ? 0.4 : 1,
                    boxShadow: active ? "0 0 0 2px white, 0 0 0 4px #000" : "none",
                    transition: "opacity 0.15s",
                  }}
                >
                  {t.name}
                </button>
              );
            })}
          </div>
        </div>

        {/* Stage toggles + count */}
        <div
          style={{
            display: "flex",
            flexWrap: "wrap",
            alignItems: "center",
            gap: 16,
          }}
        >
          <Toggle
            label="Starter stage"
            checked={starterOnly}
            onChange={setStarterOnly}
          />
          <Toggle
            label="Fully evolved"
            checked={fullyEvolvedOnly}
            onChange={setFullyEvolvedOnly}
          />
          <span style={{ marginLeft: "auto", fontSize: 14, color: "#555" }}>
            Showing {results.length} of {allMonsters.length}
            {isFiltered && (
              <>
                {" · "}
                <button
                  type="button"
                  onClick={resetAll}
                  style={{
                    background: "none",
                    border: "none",
                    color: "#0066cc",
                    cursor: "pointer",
                    fontSize: 14,
                    textDecoration: "underline",
                    padding: 0,
                  }}
                >
                  Reset
                </button>
              </>
            )}
          </span>
        </div>
      </div>

      {/* ---------- Results ---------- */}
      {results.length === 0 ? (
        <p style={{ textAlign: "center", padding: 32, color: "#555" }}>
          No monsters match these filters.
        </p>
      ) : (
        <div
          style={{
            display: "grid",
            gridTemplateColumns: `repeat(auto-fill, minmax(min(100%, ${minColumnWidth}px), 1fr))`,
            gap,
            width: "100%",
          }}
        >
          {results.map((m) => (
            <div
              key={m.monsterKey}
              style={{ display: "flex", justifyContent: "center" }}
            >
              <MonsterBadge data={m} scale={2} />
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
