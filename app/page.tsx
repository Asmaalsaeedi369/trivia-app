import { Quiz } from "@/components/Quiz";
import { opentdbScience } from "@/data/opentdb";

// Every question comes from Open Trivia DB, fetched and translated into Arabic
// by the Trivia Translator and saved in data/opentdb-science-ar.json.
// The game reads that file; it never calls an API while you play.
export default function Home() {
  return <Quiz pool={opentdbScience} roundSize={5} timeLimit={15} />;
}
