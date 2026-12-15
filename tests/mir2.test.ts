import assert from 'node:assert/strict';
import { test } from 'node:test';
import { killReward } from '../public/games/mir2/rules.mjs';

const wolf = { exp: 12, temp: false, rareEquipment: false };
const elite = { exp: 38, temp: true, rareEquipment: true };

test('Mir2 uses the selected experience and equipment thresholds', () => {
  assert.deepEqual(killReward('classic', wolf, () => .2), { experience: 12, item: null });
  assert.deepEqual(killReward('super', wolf, () => .2), { experience: 36, item: 'cloth' });
  assert.deepEqual(killReward('super', wolf, () => .4), { experience: 36, item: null });
  assert.deepEqual(killReward('super', wolf, () => .001), { experience: 36, item: 'iron' });
});

test('Mir2 includes eligible rare loot within the equipment chance', () => {
  assert.equal(killReward('classic', elite, () => .019).item, 'womaW');
  assert.equal(killReward('classic', elite, () => .02).item, 'steelW');
  assert.equal(killReward('super', elite, () => .049).item, 'womaW');
  assert.equal(killReward('super', elite, () => .05).item, 'steelW');
});
