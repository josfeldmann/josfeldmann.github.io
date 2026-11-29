import Image from "next/image";
import styles from "./page.module.css";
import Link from "next/link";
import NavBar from "./components/ui/navbar";

export default function Home() {
  return (
    <div>


      <h2>Novamon</h2>
      <p>
        Novamon are fictional creatures created for Novamon Seed, a monster catching RPG being developed by <a href="https://screensmith.net/">Screen Smith</a> (Me).
        This site serves as a wiki for displaying information about the in game monsters, items, and data.
        All of the data is pulled directly from the game files and is updated as the game is updated.
      </p>



      <img src="data/Novamon-Seed-Title-Screen.png"></img>
      <h2>Novamon: Seed</h2>
      <p>
        Novamon Seed is an upcoming monster catching RPG. 
        It is a turn based RPG where you collect monsters and free an island from the controls of Team Seed, a terrorist oganization.
        The game has 200+ monsters called Novamon and should take ~5 hours to beat. 
        While the game is shorter I am making a bunch of challenge and randomization modes to make the game more replayable.
        My goal with this game is to make a solid and complete framework that I will open source and then use to make larger games.
      </p>

      <h2>All Designs and Sprites are Free to Use</h2>
      <p>
        One of the important parts of Novamon, and a major motivation to create the game, is that <b>all monster designs and sprites are licensed under some form of a Creative Commons License</b>.
        This means anyone can use the designs and sprites here for any type of game with no commercial restrictions or permissions needed.
        You can make mods, fan games, and spin off games, commercial or non commercial, without having to worry about DMCAs as long as you credit the authors apporpriately.
        The framework, code, and other assets for the game itself will also be open sourced eventually after the release of Novamon Seed.
      </p>
    </div>
  )
}
