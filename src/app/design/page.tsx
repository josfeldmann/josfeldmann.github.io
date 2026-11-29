import type { Metadata } from "next";
import { pageMetadata } from "@/app/components/data/PageMetadata";
import Image from "next/image";
import styles from "./page.module.css";
import Link from "next/link";

export const metadata: Metadata = pageMetadata(
  "Design",
  "/design.html",
  "The game design and balance decisions behind Novamon."
);

export default function Design() {
  return (
    <div>
      

      <h2>Design</h2>
      <p>
        Here are some of the design decisions I have made concerning game balance:
      </p>
      <ul>
        <li>Almost all Novamon have two types, with gimmicky exceptions</li>
        <li>Types have passive traits and stat bonuses associated with them</li>
        <li>Final stage Novamon have the same Base Stat Totals (before type stat boosts), except for gimmicky exceptions</li>
        <li>All Novamon have passive abiilities tied to their design in addition to normal customizable abilities</li>
        <li>RNG has been removed as a combat mechanic. Accuracy does not exist, stat changes are percent based, and statuses are charge based</li>
        <li>Stat boosts max out at 200% meaning the max you can get is double attack, double def etc</li>
      </ul>

     </div>
  )
}