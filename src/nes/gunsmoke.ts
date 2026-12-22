import { romCrc } from '../game/rom-crc.ts';
import { validateRom } from './cartridge.ts';

// No-Intro Gun.Smoke (USA), NES-UNROM. Match the payload independently of the header.
export function validateGunSmoke(data: Uint8Array) {
  validateRom(data);
  if (data.length !== 131088 || data[4] !== 8 || data[5] !== 0 || (data[6] & 0xfc) !== 0x20 ||
      (data[7] & 0xf3) || ((data[7] & 12) === 8 && ((data[8] & 15) || data[9])) ||
      romCrc(data.subarray(16)) !== 0xa8784932) {
    throw Error('请选择 Gun.Smoke 美版卡带（NES，Mapper 2）。');
  }
}
