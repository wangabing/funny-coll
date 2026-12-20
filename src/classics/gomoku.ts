export const size = 15;
const axes = [[1, 0], [0, 1], [1, 1], [1, -1]];
const inside = (x: number, y: number) => x >= 0 && x < size && y >= 0 && y < size;

export class Gomoku {
  board = new Uint8Array(size * size);
  moves: number[] = [];
  line: number[] = [];

  get turn() { return 1 + this.moves.length % 2; }
  get ended() { return this.line.length > 0 || this.moves.length === this.board.length; }

  play(i: number) {
    if (this.ended || this.board[i] !== 0) return;
    this.board[i] = this.turn;
    this.moves.push(i);
    for (const [dx, dy] of axes) {
      const line = [i];
      for (const sign of [-1, 1]) {
        let x = i % size, y = Math.floor(i / size);
        x += dx * sign;
        y += dy * sign;
        while (inside(x, y) && this.board[y * size + x] === this.board[i]) {
          line.push(y * size + x);
          x += dx * sign;
          y += dy * sign;
        }
      }
      if (line.length >= 5) {
        this.line = line;
        break;
      }
    }
  }

  undo(pair: boolean) {
    if (!this.moves.length) return;
    this.line = [];
    if (pair && this.turn === 1) this.board[this.moves.pop()!] = 0;
    this.board[this.moves.pop()!] = 0;
  }

  // Weigh every five-cell window through a candidate, including broken lines.
  private value(i: number, color: number) {
    let score = 0;
    for (const [dx, dy] of axes) {
      for (let start = -4; start <= 0; start++) {
        const x = i % size + start * dx, y = Math.floor(i / size) + start * dy;
        if (!inside(x, y) || !inside(x + 4 * dx, y + 4 * dy)) continue;
        let count = 0;
        for (let k = 0; k < 5; k++) {
          const stone = this.board[(y + k * dy) * size + x + k * dx];
          if (stone && stone !== color) { count = 0; break; }
          if (stone) count++;
        }
        if (count === 4) return 100000;
        score += [0, 2, 28, 460][count];
      }
    }
    return score;
  }

  reply() {
    let pick = -1, best = -Infinity;
    this.board.forEach((stone, i) => {
      if (stone) return;
      const attack = this.value(i, this.turn);
      const block = this.value(i, 3 - this.turn);
      const distance = Math.abs(i % size - 7) + Math.abs(Math.floor(i / size) - 7);
      const score = attack * 1.1 + block - distance * 0.01;
      if (score > best) { best = score; pick = i; }
    });
    return pick;
  }
}
