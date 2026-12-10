import { Quiz } from "@/components/Quiz";
import { scienceAndNature } from "@/data/questions";
import { opentdbScience, OPENTDB_CREDIT } from "@/data/opentdb";

// Our 10 hand-written questions plus the saved Open Trivia DB ones.
// Built here on the server, so only the English questions reach the browser.
const pool = [...scienceAndNature, ...opentdbScience];

export default function Home() {
  return (
    <>
      <Quiz category="Science & Nature" pool={pool} roundSize={5} timeLimit={15} />
      <footer className="credit">
        <a href={OPENTDB_CREDIT.url} target="_blank" rel="noopener noreferrer">
          {OPENTDB_CREDIT.text}
        </a>
        , licensed{" "}
        <a href={OPENTDB_CREDIT.licenseUrl} target="_blank" rel="noopener noreferrer">
          {OPENTDB_CREDIT.license}
        </a>
        .
      </footer>
    </>
  );
}
