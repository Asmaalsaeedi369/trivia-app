import { Quiz } from "@/components/Quiz";
import { opentdbBlocked, opentdbScience } from "@/data/opentdb";

// Every game asks Open Trivia DB for new questions (from the player's browser).
// The saved, translated set in data/opentdb-science-ar.json is passed along as
// the backup and as the source of the Arabic translations.
export default function Home() {
  return <Quiz pool={opentdbScience} blocked={opentdbBlocked} roundSize={5} timeLimit={15} />;
}
