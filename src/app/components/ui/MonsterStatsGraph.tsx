import React from "react";
import { Monster } from "../data/Monster";
import Link from "next/link";


type Props = {
  monster: Monster;
};

const MAX_STAT = 250;



export default function MonsterStatsGraph({ monster }: Props) {
const stats = [
    { label: "HP", value: monster.baseStats.HP, link: "../stats/HP.html", color: "#e86a73", borderColor: "#A83D70" },
    { label: "Att", value: monster.baseStats.ATTACK, link: "../stats/Attack.html", color: "#b4202a", borderColor: "#A83228" },
    { label: "Def", value: monster.baseStats.DEFENSE, link: "../stats/Defense.html", color: "#14a02e", borderColor: "#347D45" },
    { label: "Sp.Att", value: monster.baseStats.SPECIALATTACK, link: "../stats/SpecialAttack.html", color: "#793a80", borderColor: "#703A99" },
    { label: "Sp.Def", value: monster.baseStats.SPECIALDEFENSE, link: "../stats/SpecialDefense.html", color: "#285cc4", borderColor: "#294477" },
    { label: "Speed", value: monster.baseStats.SPEED, link: "../stats/Speed.html", color: "#ffd541", borderColor: "#AD8D24" },
];

  let total = 0;
  return (
    <div className="container mt-4" style={{
      width: "600px",
    }} >
    
      <div className="">


        {stats.map((stat) => {
  const widthPercent = Math.min(
    (stat.value / MAX_STAT) * 100,
    100
  );
  total += stat.value;

  return (
    <Link href = {stat.link}
    key={stat.label}
    style={{ textDecoration: 'none', color: 'inherit', display: 'block' }}
    >
    <div
      
      className="d-flex align-items-center mb-3"
      style={{ gap: "12px"}}
    >
      {/* Label + Stat Number */}
      <div
        className=""
        style={{
          width: "60px",
          textAlign: "left",
          flexShrink: 0,
        }}
      >
        {stat.label}: 
      </div>
      <div
        className=""
        style={{
          width: "30px",
          textAlign: "right",
          flexShrink: 0,
        }}
      >  
        <b>{Math.round(stat.value)}</b>
      </div>

      {/* Progress Bar */}
      <div
        className="progress flex-grow-1"
        style={{
          height: "16px",
          border: "1px solid #000000",
          borderRadius: "5px",
          overflow: "hidden",
          
          
        }}
      >
        <div
          className="progress-bar"
          role="progressbar"
          style={{
            width: `${widthPercent}%`,
            transition: "width 0.5s ease",
            height: "100%",
           // border: "1px solid #000000", //+ stat.borderColor,
            backgroundColor: stat.color
          }}
          aria-valuenow={stat.value}
          aria-valuemin={0}
          aria-valuemax={MAX_STAT}
        />
      </div>
    </div>
    </Link>
  );
})}
        Stat Total: <b>{Math.trunc(total)}</b>
      </div>
    </div>
  );
}