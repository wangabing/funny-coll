import { Controller, type ButtonKey } from 'jsnes';
export { dpadSector } from '../input/dpad.ts';

const { BUTTON_UP: up, BUTTON_DOWN: down, BUTTON_LEFT: left, BUTTON_RIGHT: right } = Controller;
export const dpadKeys = [up, down, left, right] as const;
export const sectorKeys: readonly (readonly ButtonKey[])[] = [
  [right], [right, down], [down], [down, left],
  [left], [left, up], [up], [up, right],
];
