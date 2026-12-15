export const maxSkillLevel = 5
export const levelGains = { hp: 40, mp: 16, atkMin: 2, atkMax: 3, def: 1 }

export const modes = {
  classic: { label: '普通版', level: 1, skillLevel: 1, experience: 1, equipment: 0.20, rare: 0.02 },
  super: { label: '超级版', level: 40, skillLevel: maxSkillLevel, experience: 3, equipment: 0.40, rare: 0.05 },
}

const common = ['iron', 'cloth', 'helmA', 'neckA', 'ringA', 'bootsA']
const cave = ['steelW', 'steelA', 'steelH']
const rare = ['womaW', 'womaA', 'womaR', 'womaH']

export function killReward(mode, monster, random = Math.random) {
  const rules = modes[mode]
  const experience = monster.exp * rules.experience
  const roll = random()
  if (roll >= rules.equipment) return { experience, item: null }

  const pool = monster.rareEquipment && roll < rules.rare ? rare : monster.temp ? cave : common
  return { experience, item: pool[Math.floor(random() * pool.length)] }
}
