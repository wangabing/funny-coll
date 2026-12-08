export const MAX_ROM_BYTES = 4 * 1024 * 1024;

export function validateRom(data: Uint8Array): void {
  if (data.length < 16 || ![0x4e, 0x45, 0x53, 0x1a].every((byte, i) => data[i] === byte)) {
    throw new Error('不是有效的 iNES / NES 2.0 卡带。');
  }
  if (data.length > MAX_ROM_BYTES) throw new Error('卡带文件超过 4 MB。');
  const nes2 = (data[7] & 0x0c) === 0x08;
  function bytes(low: number, high: number, bank: number) {
    return high === 15 ? 2 ** (low >> 2) * ((low & 3) * 2 + 1) : (high * 256 + low) * bank;
  }
  const prg = bytes(data[4], nes2 ? data[9] & 15 : 0, 16384);
  const chr = bytes(data[5], nes2 ? data[9] >> 4 : 0, 8192);
  const offset = (data[6] & 4) ? 528 : 16;
  if (!prg || offset + prg + chr > data.length) throw new Error('卡带不完整，或使用了不支持的文件格式。');
  if ((nes2 ? data[12] & 3 : data[9] & 1) === 1 || (nes2 && (data[12] & 3) === 3)) {
    throw new Error('当前播放器只支持 NTSC 时序。');
  }
}
