import {
  BOARD_HEIGHT, BOARD_WIDTH, PIECE_KINDS, VISIBLE_TOP, createEngine,
  getPieceCells, getPiecePreview, type Engine, type PieceKind, type Playfield,
  type SerializedState,
} from 'tetris-toolkit';

export const SAVE_KEY = 'funny-coll:tetris';
const linePoints = [0, 100, 300, 700, 1500];
const fallTime = [800, 600, 450, 300, 180, 100];
const softTapMs = 25;
export type Direction = 'left' | 'right' | 'down';
type Effect = (event: 'move' | 'lock' | 'clear' | 'end') => void;
export interface Save {
  version: 1;
  rows: number;
  speed: number;
  sound: boolean;
  best: number;
  last: number | null;
  round: { state: SerializedState; score: number } | null;
}
export const newSave = (): Save => ({ version: 1, rows: 0, speed: 1, sound: false, best: 0, last: null, round: null });

const integer = (value: unknown, min = 0, max = Number.MAX_SAFE_INTEGER): value is number =>
  typeof value === 'number' && Number.isSafeInteger(value) && value >= min && value <= max;
const record = (value: unknown): value is Record<string, unknown> => typeof value === 'object' && value !== null;
const kind = (value: unknown): value is PieceKind => PIECE_KINDS.includes(value as PieceKind);
const number = (value: unknown): value is number => typeof value === 'number' && Number.isFinite(value);
const isKinds = (value: unknown): boolean => Array.isArray(value) && value.every(kind);

function isSnapshot(value: unknown): value is SerializedState {
  if (!record(value) || value.version !== 1 || !record(value.state)) return false;
  const s = value.state;
  if (s.mode !== 'marathon' || !record(s.phase) || !record(s.bag)) return false;
  const p = s.phase;
  if (p.kind !== 'playing' && p.kind !== 'lineClearAnim') return false;
  if (p.kind === 'lineClearAnim' && (!Array.isArray(p.rows) || !p.rows.length ||
    !p.rows.every((y) => integer(y, 0, BOARD_HEIGHT - 1)) || !number(p.animMs) ||
    !['none', 'mini', 'full'].includes(String(p.tSpin)))) return false;
  if (!(Array.isArray(s.board) && s.board.length === BOARD_HEIGHT &&
    s.board.every((row) => Array.isArray(row) && row.length === BOARD_WIDTH && row.every((c) => c === null || kind(c))))) return false;
  const a = s.active;
  if (p.kind === 'playing' || a !== null) {
    if (!record(a) || !kind(a.kind) || !integer(a.rotation, 0, 3) || !integer(a.x, -4, BOARD_WIDTH) ||
      !integer(a.y, -4, BOARD_HEIGHT) || !number(a.lowestY) || !number(a.lockTimerMs) ||
      !integer(a.lockResets) || typeof a.lastActionWasRotation !== 'boolean') return false;
  }
  return isKinds(s.queue) && isKinds(s.bag.upcoming) && number(s.bag.seed) &&
    ['score', 'lines', 'level', 'lockCount'].every((k) => integer(s[k])) &&
    ['elapsedMs', 'gravityAccumulatorMs', 'combo'].every((k) => number(s[k])) &&
    typeof s.backToBack === 'boolean';
}

export function readSave(raw: string | null): Save {
  const fallback = newSave();
  if (!raw) return fallback;
  try {
    const s: unknown = JSON.parse(raw);
    if (!record(s) || s.version !== 1) return fallback;
    return {
      version: 1,
      rows: integer(s.rows, 0, 9) ? s.rows : fallback.rows,
      speed: integer(s.speed, 1, 6) ? s.speed : fallback.speed,
      sound: s.sound === true,
      best: integer(s.best) ? s.best : 0,
      last: integer(s.last) ? s.last : null,
      round: record(s.round) && integer(s.round.score) && isSnapshot(s.round.state) ? { state: s.round.state, score: s.round.score } : null,
    };
  } catch {
    return fallback;
  }
}

export function openingBoard(rows: number, random = Math.random): Playfield {
  return Array.from({ length: BOARD_HEIGHT }, (_, y) => {
    if (y < BOARD_HEIGHT - rows) return Array<null>(BOARD_WIDTH).fill(null);
    const gap = Math.floor(random() * BOARD_WIDTH);
    return Array.from({ length: BOARD_WIDTH }, (_, x) =>
      x === gap || random() < .23 ? null : PIECE_KINDS[(x + y) % PIECE_KINDS.length]);
  });
}

export function levelAt(speed: number, lines: number): number {
  return Math.min(fallTime.length, speed + Math.floor(lines / 20));
}

export class Session {
  readonly settings: Save;
  private readonly effect: Effect;
  private engine: Engine;
  private pause = false;
  private score = 0;
  private activeSpeed: number;
  private softAge = 0;
  private softReleased = false;
  private held = new Set<Direction>();
  private reconcile = false;

  constructor(settings: Save, effect: Effect = () => {}) {
    this.settings = settings;
    this.effect = effect;
    this.activeSpeed = settings.speed;
    const saved = settings.round;
    this.engine = this.makeEngine(saved?.state);
    this.pause = saved !== null;
    this.score = saved?.score ?? 0;
  }

  private makeEngine(saved?: SerializedState): Engine {
    const engine = createEngine({
      settings: { softDropFactor: 60 },
      gravity: () => fallTime[levelAt(this.activeSpeed, this.engine.getSnapshot().lines) - 1],
      restore: saved ? {
        version: 1,
        state: {
          ...saved.state,
          softDropping: false,
          autoshift: { direction: 0, chargedMs: 0, arrAccumulatorMs: 0 },
        },
      } : undefined,
    });
    engine.on('lineClear', ({ lines }) => { this.addScore(linePoints[lines] ?? 0); this.effect('clear'); });
    engine.on('pieceHardDrop', ({ cellsFallen }) => this.addScore(cellsFallen * 2));
    engine.on('softDropRow', ({ cellsFallen }) => this.addScore(cellsFallen));
    engine.on('pieceLock', () => this.effect('lock'));
    engine.on('pieceMove', () => this.effect('move'));
    engine.on('pieceRotate', () => this.effect('move'));
    return engine;
  }

  get phase() {
    const phase = this.engine.getSnapshot().phase.kind;
    if (phase === 'menu') return 'ready';
    if (phase === 'gameOver') return 'ended';
    return this.pause ? 'paused' : 'playing';
  }

  get snapshot() { return this.engine.getSnapshot(); }
  get points() { return this.phase === 'ready' ? (this.settings.last ?? 0) : this.score; }
  get level() { return levelAt(this.phase === 'ready' ? this.settings.speed : this.activeSpeed, this.phase === 'ready' ? 0 : this.snapshot.lines); }

  private addScore(points: number) {
    this.score += points;
    this.settings.best = Math.max(this.score, this.settings.best);
  }

  start(seed?: number, board = openingBoard(this.settings.rows)) {
    this.releaseAll();
    this.activeSpeed = this.settings.speed;
    this.pause = false;
    this.score = 0;
    this.reconcile = false;
    this.engine.startGame({ mode: 'marathon', seed, presetBoard: board, startLevel: this.activeSpeed });
  }

  reset() {
    if (this.phase === 'playing' || this.phase === 'paused') this.settings.last = this.score;
    this.releaseAll();
    this.engine.destroy();
    this.settings.round = null;
    this.pause = false;
    this.engine = this.makeEngine();
  }

  togglePause() {
    if (this.phase !== 'playing' && this.phase !== 'paused') return;
    this.releaseAll();
    this.pause = !this.pause;
  }

  primary() {
    if (this.phase === 'ready' || this.phase === 'ended') this.start();
    else if (this.phase === 'paused') this.togglePause();
    else this.input('hardDrop');
  }

  rotate() { this.input('rotateCW'); }

  private input(kind: 'rotateCW' | 'hardDrop') {
    if (this.phase !== 'playing' || this.snapshot.phase.kind !== 'playing') return;
    this.engine.dispatch({ kind });
    this.tick(0);
  }

  press(direction: Direction) {
    if (this.phase !== 'playing' || this.held.has(direction)) return;
    this.held.add(direction);
    if (this.snapshot.phase.kind !== 'playing') { this.reconcile = true; return; }
    if (direction === 'down') {
      this.softAge = 0;
      this.softReleased = false;
      this.engine.softDrop();
    } else if (direction === 'left') this.engine.moveLeft();
    else this.engine.moveRight();
    this.engine.tick(0);
  }

  release(direction: Direction) {
    if (!this.held.delete(direction)) return;
    if (this.snapshot.phase.kind !== 'playing') { this.reconcile = true; return; }
    if (direction === 'left') this.engine.releaseMoveLeft();
    else if (direction === 'right') this.engine.releaseMoveRight();
    else if (this.softAge >= softTapMs) this.engine.releaseSoftDrop();
    else this.softReleased = true;
    this.engine.tick(0);
    if (direction !== 'down') {
      const opposite = direction === 'left' ? 'right' : 'left';
      if (this.snapshot.autoshift.direction === 0 && this.held.delete(opposite)) this.press(opposite);
    }
  }

  releaseAll() {
    this.held.clear();
    this.softReleased = false;
    this.reconcile = true;
    this.syncControls();
  }

  private syncControls() {
    if (!this.reconcile || this.snapshot.phase.kind !== 'playing') return;
    this.reconcile = false;
    this.engine.releaseMoveLeft();
    this.engine.releaseMoveRight();
    if (!this.held.has('down')) this.engine.releaseSoftDrop();
    else if (!this.snapshot.softDropping) this.engine.softDrop();
    const horizontal = [...this.held].reverse().find((d) => d !== 'down');
    if (horizontal === 'left') this.engine.moveLeft();
    if (horizontal === 'right') this.engine.moveRight();
    this.engine.tick(0);
  }

  tick(ms: number) {
    if (this.phase !== 'playing') return;
    this.syncControls();
    this.engine.tick(Math.min(ms, 34));
    if (this.softReleased && this.snapshot.phase.kind === 'playing') {
      this.softAge += ms;
      if (this.softAge >= softTapMs) {
        this.softReleased = false;
        this.engine.releaseSoftDrop();
        this.engine.tick(0);
      }
    } else if (this.held.has('down')) this.softAge += ms;
    this.engine.clearInputLog();
    if (this.snapshot.phase.kind === 'gameOver') {
      this.settings.last = this.score;
      this.effect('end');
    }
  }

  save(): Save {
    return {
      ...this.settings,
      round: this.phase === 'playing' || this.phase === 'paused'
        ? { state: this.engine.serialize(), score: this.score } : null,
    };
  }
}

export function cellsFor(s: Session): (PieceKind | null)[] {
  const { active, board } = s.snapshot;
  const cells = board.slice(VISIBLE_TOP).flat();
  if (active && s.phase !== 'ended') {
    for (const [x, y] of getPieceCells(active.kind, active.rotation, active.x, active.y)) {
      if (y >= VISIBLE_TOP && y < BOARD_HEIGHT && x >= 0 && x < BOARD_WIDTH) cells[(y - VISIBLE_TOP) * BOARD_WIDTH + x] = active.kind;
    }
  }
  return cells;
}

export function previewFor(piece: PieceKind | undefined): (PieceKind | null)[] {
  const cells = Array<PieceKind | null>(16).fill(null);
  if (piece) {
    const { cells: offsets } = getPiecePreview(piece);
    const left = Math.min(...offsets.map(([x]) => x));
    const top = Math.min(...offsets.map(([, y]) => y));
    for (const [x, y] of offsets) cells[(y - top) * 4 + x - left] = piece;
  }
  return cells;
}
