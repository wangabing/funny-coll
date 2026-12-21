import type { games, fileGames } from '../data/games';

type Game = typeof games[number]['slug'] | typeof fileGames[number]['slug'];
type GameEvent = 'game_ready' | 'game_load_error' | 'game_start' | 'game_start_attempt';

export function gameAnalytics(game: Game) {
  const reported = new Set<GameEvent>();
  return (name: GameEvent, data: Record<string, string> = {}) => {
    if (reported.has(name)) return;
    reported.add(name);
    const duration = name === 'game_ready' || name === 'game_load_error' ? { load_ms: Math.round(performance.now()) } : {};
    document.dispatchEvent(new CustomEvent('funny-coll:game-analytics', { detail: { name, data: { game, ...duration, ...data } } }));
  };
}
