import { Quiz } from "@/components/Quiz";
import { scienceAndNature } from "@/data/questions";
import { opentdbScience } from "@/data/opentdb";

// Our 10 hand-written questions plus the saved Open Trivia DB ones, each in
// English and Arabic. Built on the server; the game never calls an API.
const pool = [...scienceAndNature, ...opentdbScience];

export default function Home() {
  return <Quiz pool={pool} roundSize={5} timeLimit={15} />;
}
