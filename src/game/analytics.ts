type Game = 'tetris' | 'contra' | 'kof97' | 'dino' | 'wofa' | 'station';
type GameEvent = 'game_ready' | 'game_load_error' | 'game_start' | 'game_start_attempt' | 'game_complete' | 'game_replay';

export function siteEvent(name: GameEvent | 'curated_open', data: Record<string, string | number>) {
  document.dispatchEvent(new CustomEvent('funny-coll:game-analytics', { detail: { name, data } }));
}

export function gameAnalytics(game: Game) {
  const reported = new Set<GameEvent>();
  return (name: GameEvent, data: Record<string, string> = {}) => {
    if (reported.has(name)) return;
    reported.add(name);
    const duration: Record<string, number> = name === 'game_ready' || name === 'game_load_error' ? { load_ms: Math.round(performance.now()) } : {};
    siteEvent(name, { game, ...duration, ...data });
  };
}
