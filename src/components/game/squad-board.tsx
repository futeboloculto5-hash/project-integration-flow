import { useMemo } from "react";
import { Button } from "@/components/ui/button";
import { createMatch, createTeam, playerPositions, type Formation } from "@/lib/match/engine";
import type { Player } from "@/lib/game/career";

export function SquadBoard({ players, formation, onPlayer }: { players: Player[]; formation: Formation; onPlayer: (player: Player) => void }) {
  const positions = useMemo(() => {
    const team = createTeam("", "", "", 0, players.map((p, i) => ({ ...p, number: i + 1, energy: 100, yellow: false, sentOff: false, goals: 0, form: 6.5 })), formation);
    return playerPositions(createMatch(team, team, "preview"), "home");
  }, [players, formation]);
  return <div className="g-squad-board" aria-label={`Titulares em ${formation}`}>
    <div className="g-board-half" /><div className="g-board-circle" /><div className="g-board-box" />
    {positions.map(({ p, x, y }) => {
      const player = players.find((item) => item.id === p.id);
      if (!player) return null;
      return <Button key={p.id} variant="ghost" className="g-board-player" style={{ left: `${y}%`, top: `${94 - x * 1.08}%` }} onClick={() => onPlayer(player)} aria-label={`${p.name}, ${p.pos}, força ${p.rating}`}>
        <span className="g-board-shirt">{p.rating}</span><b>{p.name.split(" ").at(-1)}</b>
      </Button>;
    })}
  </div>;
}