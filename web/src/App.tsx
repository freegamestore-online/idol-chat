import {
  GameAuth,
  GameResultScreen,
  GameShell,
  GameTopbar,
  ScorePopup,
  StartScreen,
  useHaptics,
  useShake,
} from "@freegamestore/games";
import { useRef, useState } from "react";
import { GameGrid } from "./components/GameGrid";
import { useHighScore } from "./hooks/useHighScore";
import { litGrid, nextCell, pointsFor, ROUNDS } from "./lib/lights";

type Phase = "start" | "play" | "done";
type Cell = { row: number; col: number };

const HOW_TO_PLAY = [
  { heading: "Find the light", text: "One cell on the grid lights up. Tap it." },
  { heading: "Be quick", text: "The faster the tap, the more points you score." },
  { heading: `${ROUNDS} lights`, text: "Clear them all to finish the round." },
] as const;

/**
 * Example game: tap the lit cell. It shows the start screen, the feel kit
 * (score pop-ups, shake, haptics) and the result screen. Replace it with your game.
 */
export default function App() {
  const [phase, setPhase] = useState<Phase>("start");
  const [score, setScore] = useState(0);
  const [round, setRound] = useState(0);
  const [lit, setLit] = useState<Cell>(() => nextCell(null));
  const [pops, setPops] = useState<{ id: number; points: number; x: number; y: number }[]>([]);
  const { highScore: best, updateHighScore: updateBest } = useHighScore("Idol Chat-best");
  const [isNewBest, setIsNewBest] = useState(false);
  const shownAt = useRef(0);
  const popId = useRef(0);
  const areaRef = useRef<HTMLDivElement>(null);
  const shake = useShake(areaRef);
  const haptics = useHaptics();

  function start() {
    setScore(0);
    setRound(0);
    setLit(nextCell(null));
    shownAt.current = performance.now();
    setPhase("play");
  }

  function tapCell(row: number, col: number, event?: { clientX: number; clientY: number }) {
    if (phase !== "play") return;
    if (row !== lit.row || col !== lit.col) {
      shake();
      haptics.pulse(40);
      return;
    }
    const points = pointsFor(performance.now() - shownAt.current);
    const area = areaRef.current?.getBoundingClientRect();
    popId.current += 1;
    setPops((p) => [
      ...p,
      {
        id: popId.current,
        points,
        x: (event?.clientX ?? 0) - (area?.left ?? 0),
        y: (event?.clientY ?? 0) - (area?.top ?? 0),
      },
    ]);
    haptics.pulse(15);
    const total = score + points;
    setScore(total);
    if (round + 1 >= ROUNDS) {
      setIsNewBest(total > best);
      updateBest(total);
      haptics.pulse([30, 40, 30]);
      setPhase("done");
      return;
    }
    setRound(round + 1);
    setLit(nextCell(lit));
    shownAt.current = performance.now();
  }

  if (phase === "start") {
    return (
      <GameShell topbar={<GameTopbar title="Idol Chat" score={0} />}>
        <GameAuth />
        <StartScreen
          title="Idol Chat"
          tagline="Tap the light, fast."
          howToPlay={HOW_TO_PLAY}
          onPlay={start}
        />
      </GameShell>
    );
  }

  const grid = litGrid(lit);
  return (
    <GameShell
      topbar={
        <GameTopbar
          title="Idol Chat"
          showScore
          score={score}
          stats={[{ label: "Best", value: best }]}
        />
      }
    >
      <GameAuth />
      <div ref={areaRef} className="relative flex h-full w-full items-center justify-center">
        <GameGrid
          grid={grid}
          onCellClick={(r, c) => tapCell(r, c)}
          renderCell={(on, r, c) => (
            <button
              type="button"
              aria-label={`Row ${r + 1}, column ${c + 1}${on ? ", lit" : ""}`}
              onClick={(e) => {
                e.stopPropagation();
                tapCell(r, c, e);
              }}
              className={`size-full rounded-lg border border-line outline-none transition-colors focus-visible:ring-4 focus-visible:ring-accent-ink motion-reduce:transition-none ${on ? "bg-accent shadow-lg" : "bg-panel"}`}
            />
          )}
        />
        {pops.map((p) => (
          <ScorePopup
            key={p.id}
            points={p.points}
            x={p.x}
            y={p.y}
            onDone={() => setPops((all) => all.filter((q) => q.id !== p.id))}
          />
        ))}
      </div>
      {phase === "done" && (
        <GameResultScreen
          tone="win"
          title="Round complete"
          message={`You cleared all ${ROUNDS} lights.`}
          stats={[
            { label: "Score", value: String(score) },
            { label: "Best", value: String(best) },
          ]}
          badge={isNewBest ? "New best!" : undefined}
          action={{ label: "Play again", onClick: start }}
        />
      )}
    </GameShell>
  );
}
