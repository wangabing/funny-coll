const glyphs: Record<string, string> = {
  A: '01110 10001 10001 11111 10001 10001 10001',
  E: '11111 10000 10000 11110 10000 10000 11111',
  G: '01110 10001 10000 10111 10001 10001 01110',
  I: '11111 00100 00100 00100 00100 00100 11111',
  L: '10000 10000 10000 10000 10000 10000 11111',
  N: '10001 11001 10101 10011 10001 10001 10001',
  R: '11110 10001 10001 11110 10100 10010 10001',
  S: '01111 10000 10000 01110 00001 00001 11110',
};

// Original homebrew: assemble a small NROM with a pixel range, two probes
// and distinct A/B tones. The player never needs a third-party ROM to boot.
export function makeDemo(): Uint8Array {
  const program: number[] = [];
  const labels = new Map<string, number>();
  const branches: [number, string][] = [];
  const put = (...data: number[]) => program.push(...data);
  const mark = (name: string) => labels.set(name, program.length);
  const branch = (opcode: number, target: string) => {
    put(opcode, 0);
    branches.push([program.length - 1, target]);
  };
  const set = (address: number, value: number) => put(0xa9, value, 0x8d, address & 255, address >> 8);
  const reg = (opcode: number, address: number) => put(opcode, address & 255, address >> 8);
  const vblank = (label: string) => {
    mark(label);
    reg(0x2c, 0x2002); // BIT PPUSTATUS
    branch(0x10, label);
  };
  const ppuAddress = (address: number) => {
    set(0x2006, address >> 8);
    set(0x2006, address & 255);
  };

  put(0x78, 0xd8, 0xa2, 0xff, 0x9a);
  for (const address of [0x2000, 0x2001, 0x4010, 0x4015]) set(address, 0);
  vblank('boot1');
  vblank('boot2');
  ppuAddress(0x3f00);
  put(0xa2, 0);
  mark('palette');
  reg(0xbd, 0x8500); // LDA palette,X
  reg(0x8d, 0x2007);
  put(0xe8, 0xe0, 32);
  branch(0xd0, 'palette');
  ppuAddress(0x2000);
  for (let page = 0; page < 4; page++) {
    put(0xa2, 0);
    mark('map' + page);
    reg(0xbd, 0x8600 + page * 256);
    reg(0x8d, 0x2007);
    put(0xe8);
    branch(0xd0, 'map' + page);
  }
  set(0x2003, 0);
  put(0xa2, 0, 0xa9, 0xff);
  mark('oam');
  reg(0x8d, 0x2004);
  put(0xe8);
  branch(0xd0, 'oam');
  for (const [address, value] of [[1, 52], [2, 144], [3, 189], [4, 162]]) set(address, value);
  set(0x2005, 0);
  set(0x2005, 0);
  set(0x2001, 0x1e);

  vblank('loop');
  set(0x4016, 1);
  set(0x4016, 0);
  for (const [port, bits, x, y] of [[0x4016, 0, 1, 2], [0x4017, 5, 3, 4]]) {
    put(0xa2, 8);
    mark('read' + port);
    reg(0xad, port);
    put(0x4a, 0x26, bits, 0xca);
    branch(0xd0, 'read' + port);
    for (const [mask, axis, edge, increment] of [[1, x, 240, 1], [2, x, 8, 0], [4, y, 214, 1], [8, y, 62, 0]]) {
      const skip = 'move' + port + mask;
      put(0xa5, bits, 0x29, mask);
      branch(0xf0, skip);
      put(0xa5, axis, 0xc9, edge);
      branch(0xf0, skip);
      put(increment ? 0xe6 : 0xc6, axis);
      mark(skip);
    }
  }
  put(0xa5, 0, 0x29, 0xc0);
  branch(0xf0, 'silent');
  set(0x4015, 1);
  set(0x4000, 0xbf);
  put(0xa5, 0, 0x29, 0x40);
  branch(0xf0, 'higher');
  put(0xa9, 0xc0);
  branch(0xd0, 'pitch');
  mark('higher');
  put(0xa9, 0x85);
  mark('pitch');
  reg(0x8d, 0x4002);
  set(0x4003, 0x08);
  branch(0xd0, 'sprites');
  mark('silent');
  set(0x4015, 0);
  mark('sprites');
  set(0x2003, 0);
  for (const [x, y, palette] of [[1, 2, 0], [3, 4, 1]]) {
    put(0xa5, y);
    reg(0x8d, 0x2004);
    set(0x2004, 6);
    set(0x2004, palette);
    put(0xa5, x);
    reg(0x8d, 0x2004);
  }
  reg(0x4c, 0x8000 + labels.get('loop')!);
  for (const [at, name] of branches) {
    const offset = labels.get(name)! - at - 1;
    if (offset < -128 || offset > 127) throw new Error('Homebrew branch out of range');
    program[at] = offset & 255;
  }

  const prg = new Uint8Array(16_384);
  prg.set(program);
  prg.set([0x00, 0x80, 0x00, 0x80, 0x00, 0x80], 0x3ffa);
  prg.set([
    0x0c, 0x1c, 0x2c, 0x36, 0x0c, 0x01, 0x11, 0x2c,
    0x0c, 0x05, 0x16, 0x36, 0x0c, 0x0c, 0x1c, 0x2c,
    0x0c, 0x0c, 0x2c, 0x30, 0x0c, 0x05, 0x26, 0x30,
    0x0c, 0x0c, 0x2c, 0x30, 0x0c, 0x0c, 0x2c, 0x30,
  ], 0x500);
  const chr = new Uint8Array(8192);
  function tile(id: number, rows: string) {
    rows.split(' ').forEach((row, y) => {
      [...row].forEach((value, x) => {
        const c = Number(value);
        chr[id * 16 + y] |= (c & 1) << (7 - x);
        chr[id * 16 + y + 8] |= ((c >> 1) & 1) << (7 - x);
      });
    });
  }
  tile(1, '00000000 00000000 00000000 00010000 00000000 00000000 00000000 00000000');
  tile(2, '00000000 00000000 00000000 00000000 00000000 00000000 00000010 01000011');
  tile(3, '11111111 00000000 00000000 00000000 00000000 00000000 00000000 10000000');
  tile(4, '22222222 11111111 01010101 00000000 00000000 00000000 00001000 00000000');
  tile(5, '00000000 00010000 00010000 00010000 11111111 00010000 00010000 00010000');
  tile(6, '00033000 00333300 23333332 22233222 03333330 00333300 00100100 00000000');
  tile(7, '00000000 00000000 00000222 00002222 00022222 00222222 02222222 22222222');
  tile(8, '00000000 00000000 22200000 22220000 22222000 22222200 22222220 22222222');
  tile(9, '22222222 22222222 22222222 22222222 22222222 22222222 22222222 22222222');
  const chars = Object.keys(glyphs);
  chars.forEach((char, index) => tile(16 + index, glyphs[char].replaceAll('1', '3')));

  const map = new Uint8Array(1024);
  for (let y = 0; y < 30; y++) {
    for (let x = 0; x < 32; x++) {
      if (y < 19 && (x * 13 + y * 19) % 23 < 2) map[y * 32 + x] = 1;
      if (y === 18 && x % 5 < 3) map[y * 32 + x] = 2;
      if (y === 19) map[y * 32 + x] = 3;
      if (y > 19 && (y - 22) % 3 === 0) map[y * 32 + x] = 3;
      if (y === 21 || y === 24 || y === 27) { if (x % 4 === 1) map[y * 32 + x] = 5; }
      if (y === 28) map[y * 32 + x] = 4;
    }
  }
  for (const [x, y, width] of [[3, 17, 5], [10, 15, 6], [17, 17, 4], [23, 16, 6]]) {
    map[y * 32 + x] = 7;
    for (let col = x + 1; col < x + width - 1; col++) map[y * 32 + col] = 9;
    map[y * 32 + x + width - 1] = 8;
    for (let row = y + 1; row <= 18; row++) map.fill(9, row * 32 + x, row * 32 + x + width);
  }
  [...'SIGNAL RANGE'].forEach((char, x) => { if (char !== ' ') map[5 * 32 + 10 + x] = 16 + chars.indexOf(char); });
  prg.set(map, 0x600);
  const rom = new Uint8Array(16 + prg.length + chr.length);
  rom.set([0x4e, 0x45, 0x53, 0x1a, 1, 1]);
  rom.set(prg, 16);
  rom.set(chr, 16 + prg.length);
  return rom;
}
