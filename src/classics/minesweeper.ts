export class Minefield {
  size: number;
  total: number;
  mines = new Set<number>();
  flags = new Set<number>();
  open = new Set<number>();
  hit = -1;
  phase: 'ready' | 'playing' | 'lost' | 'won' = 'ready';

  constructor(large = false) {
    this.size = large ? 12 : 9;
    this.total = large ? 22 : 10;
  }

  neighbors(i: number) {
    const n = this.size;
    const cells = [];
    for (let y = -1; y <= 1; y++) {
      for (let x = -1; x <= 1; x++) {
        const col = i % n + x;
        const row = Math.floor(i / n) + y;
        if ((x || y) && col >= 0 && col < n && row >= 0 && row < n) cells.push(row * n + col);
      }
    }
    return cells;
  }

  count(i: number) {
    return this.neighbors(i).filter(cell => this.mines.has(cell)).length;
  }

  get ended() {
    return this.phase === 'lost' || this.phase === 'won';
  }

  flag(i: number) {
    if (this.ended || this.open.has(i)) return;
    if (this.flags.has(i)) this.flags.delete(i);
    else if (this.flags.size < this.total) this.flags.add(i);
  }

  reveal(i: number) {
    if (this.ended || this.flags.has(i)) return;
    if (this.phase === 'ready') {
      const safe = new Set([i, ...this.neighbors(i)]);
      const choices = Array.from({ length: this.size ** 2 }, (_, j) => j).filter(j => !safe.has(j));
      while (this.mines.size < this.total) {
        this.mines.add(choices.splice(Math.floor(Math.random() * choices.length), 1)[0]);
      }
      this.phase = 'playing';
    }

    let pending = [i];
    if (this.open.has(i)) {
      pending = this.neighbors(i);
      if (pending.filter(j => this.flags.has(j)).length !== this.count(i)) return;
    }
    while (pending.length) {
      const j = pending.pop()!;
      if (this.open.has(j) || this.flags.has(j)) continue;
      if (this.mines.has(j)) {
        this.hit = j;
        this.phase = 'lost';
        return;
      }
      this.open.add(j);
      if (!this.count(j)) pending.push(...this.neighbors(j));
    }
    if (this.open.size === this.size ** 2 - this.total) {
      this.phase = 'won';
      this.flags = new Set(this.mines);
    }
  }
}
