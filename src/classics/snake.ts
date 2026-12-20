export const columns = 20;
export const rows = 14;
export type Direction = 'up' | 'right' | 'down' | 'left';
const offsets = { up: -columns, right: 1, down: columns, left: -1 };

export class Snake {
  body = [147, 146, 145, 125, 105, 104, 103];
  heading: Direction = 'right';
  private turns: Direction[] = [];
  food = 152;
  score = 0;
  phase: 'ready' | 'playing' | 'paused' | 'lost' | 'won' = 'ready';

  turn(direction: Direction) {
    const last = this.turns.at(-1) ?? this.heading;
    if (direction === last || offsets[direction] === -offsets[last] || this.turns.length >= 2) return;
    this.turns.push(direction);
  }

  step() {
    if (this.phase !== 'playing') return;
    this.heading = this.turns.shift() ?? this.heading;
    const head = this.body[0];
    const next = head + offsets[this.heading];
    const outside = next < 0 || next >= columns * rows || Math.abs(head % columns - next % columns) > 1;
    // The tail moves away on this tick unless the snake is growing.
    if (outside || this.body.slice(0, -1).includes(next)) {
      this.phase = 'lost';
      return;
    }
    this.body.unshift(next);
    if (next !== this.food) {
      this.body.pop();
      return;
    }
    this.score++;
    const empty = Array.from({ length: rows * columns }, (_, i) => i).filter(i => !this.body.includes(i));
    if (empty.length === 0) this.phase = 'won';
    this.food = empty.length ? empty[Math.floor(Math.random() * empty.length)] : -1;
  }
}
