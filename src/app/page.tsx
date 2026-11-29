import type { Metadata } from "next";
import { ReactNode } from "react";
import { pageMetadata } from "./components/data/PageMetadata";
import { MonsterDatabase } from "./components/data/MonsterDatabase";
import DailyNovamon from "./components/ui/DailyNovamon";

/* ------------------------------------------------------------------ */
/* Content sections: add / reorder / edit entries here.               */
/* ------------------------------------------------------------------ */

type Section = {
  title: string;
  image: string;
  imageAlt: string;
  /** Set for pixel-art sprites so they scale up crisply. */
  pixelated?: boolean;
  body: ReactNode;
};

const SECTIONS: Section[] = [
  {
    title: "Novamon",
    image: "/data/monstergrid.png",
    imageAlt: "A grid of Novamon sprites",
    pixelated: true,
    body: (
      <>
        Novamon are fictional creatures created for Novamon Seed, a monster catching RPG being developed by{" "}
        <a href="https://screensmith.net/">Screen Smith</a> (Me). This site serves as a wiki for displaying
        information about the in game monsters, items, and data. All of the data is pulled directly from the game
        files and is updated as the game is updated.
      </>
    ),
  },
  {
    title: "Novamon: Seed",
    image: "/data/Novamon-Seed-Title-Screen.png",
    imageAlt: "Novamon Seed title screen",
    body: (
      <>
        Novamon Seed is an upcoming monster catching RPG. It is a turn based RPG where you collect monsters and free
        an island from the controls of Team Seed, a terrorist oganization. The game has 200+ monsters called Novamon
        and should take ~5 hours to beat. While the game is shorter I am making a bunch of challenge and randomization
        modes to make the game more replayable. My goal with this game is to make a solid and complete framework that
        I will open source and then use to make larger games.
      </>
    ),
  },
  {
    title: "All Designs and Sprites are Free to Use",
    image: "/data/Creative-Commons-Logo.png",
    imageAlt: "Creative Commons Logo",
    pixelated: true,
    body: (
      <>
        One of the important parts of Novamon, and a major motivation to create the game, is that{" "}
        <b>all monster designs and sprites are licensed under some form of a Creative Commons License</b>. This means
        anyone can use the designs and sprites here for any type of game with no commercial restrictions or
        permissions needed. You can make mods, fan games, and spin off games, commercial or non commercial, without
        having to worry about DMCAs as long as you credit the authors apporpriately. The framework, code, and other
        assets for the game itself will also be open sourced eventually after the release of Novamon Seed.
      </>
    ),
  },
];

/* ------------------------------------------------------------------ */
/* Site stats: add a line here to add a stat to the box.              */
/* ------------------------------------------------------------------ */

type SiteStat = {
  label: string;
  value: (db: MonsterDatabase) => number | string;
  /** Optional page to link the stat to. */
  href?: string;
};

const SITE_STATS: SiteStat[] = [
  { label: "Novamon", value: (db) => db.getAllMonsters().length, href: "/monsters.html" },
  {
    label: "Final Stage Novamon",
    value: (db) => db.getAllMonsters().filter((m) => m.isFinalStage).length,
  },
  { label: "Moves", value: (db) => db.getAllMoves().length, href: "/moves.html" },
  { label: "Abilities", value: (db) => db.getAllAbilities().length, href: "/abilities.html" },
  { label: "Types", value: (db) => db.getAllTypes().length, href: "/types.html" },
];

/* ------------------------------------------------------------------ */

function ContentSection({ section, flip }: { section: Section; flip: boolean }) {
  return (
    <section
      className={`d-flex flex-column flex-md-row align-items-center gap-4 p-4 mb-4 rounded border ${
        flip ? "flex-md-row-reverse" : ""
      }`}
      style={{ background: "rgba(0,0,0,0.02)" }}
    >
      <img
        src={section.image}
        alt={section.imageAlt}
        className="rounded flex-shrink-0"
        style={{
          width: "100%",
          maxWidth: 280,
          objectFit: "contain",
          imageRendering: section.pixelated ? "pixelated" : "auto",
        }}
      />
      <div>
        <h2>{section.title}</h2>
        <p className="mb-0">{section.body}</p>
      </div>
    </section>
  );
}

function StatsBox() {
  const db = MonsterDatabase.getInstance();
  return (
    <aside className="border rounded p-3 sticky-lg-top" style={{ top: 16 }}>
      <h5 className="mb-3">Site Stats</h5>
      <ul className="list-unstyled mb-0">
        {SITE_STATS.map((stat) => (
          <li
            key={stat.label}
            className="d-flex justify-content-between align-items-baseline py-2 border-bottom"
          >
            {stat.href ? <a href={stat.href}>{stat.label}</a> : <span>{stat.label}</span>}
            <strong className="fs-5">{stat.value(db)}</strong>
          </li>
        ))}
      </ul>
    </aside>
  );
}

export const metadata: Metadata = {
  ...pageMetadata(
    "Free-to-Use Creature Designs and Sprites",
    "/",
    "Novamon is a collection of free-to-use creature designs and sprites, with a full dex of monsters, moves, abilities, types, and more."
  ),
  title: { absolute: "Novamon - Free-to-Use Creature Designs and Sprites" },
};

export default function Home() {
  return (
    <div className="row g-4">
      <div className="col-lg-8 col-xl-9">
        {SECTIONS.map((section, i) => (
          <ContentSection key={section.title} section={section} flip={i % 2 === 1} />
        ))}
      </div>
      <div className="col-lg-4 col-xl-3">
        <StatsBox />
        <br/>
        <DailyNovamon />
      </div>
    </div>
  );
}
