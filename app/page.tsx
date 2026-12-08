import { Quiz } from "@/components/Quiz";
import { scienceAndNature } from "@/data/questions";

export default function Home() {
  return <Quiz category="Science & Nature" questions={scienceAndNature} />;
}
