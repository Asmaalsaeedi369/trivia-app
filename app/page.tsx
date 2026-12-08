import { Quiz } from "@/components/Quiz";
import { scienceAndNature } from "@/data/questions";

export default function Home() {
  return <Quiz category="Science & Nature" pool={scienceAndNature} roundSize={5} timeLimit={15} />;
}
