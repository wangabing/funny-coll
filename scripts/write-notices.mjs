import { readFile, writeFile } from 'node:fs/promises';

const files = [
  ['tetris-toolkit', '../node_modules/tetris-toolkit/LICENSE'],
  ['JSNES', '../node_modules/jsnes/LICENSE'],
  ['fflate', '../node_modules/fflate/LICENSE'],
  ['Lucide icons', '../replica/design/lucide-license.txt'],
  ['EmulatorJS 4.2.3 (https://github.com/EmulatorJS/EmulatorJS/tree/4.2.3)', '../public/arcade/4.2.3/LICENSE'],
  ['FinalBurn Neo (https://github.com/EmulatorJS/FBNeo)', '../public/arcade/4.2.3/cores/LICENSE-FBNeo.txt'],
  ['Snes9x (https://github.com/EmulatorJS/snes9x)', '../public/arcade/4.2.3/cores/LICENSE-Snes9x.txt'],
  ['SDLPAL v3.0.2025.0616 (https://github.com/sdlpal/sdlpal/tree/366bc366cbfa0b34c66b0c19171ab05d1643adfd)', '../public/pal/v3.0.2025.0616/LICENSE'],
  ['PvZ-Portable 0.3.2 (https://github.com/wszqkzqk/PvZ-Portable/tree/0.3.2)', '../public/games/pvz/portable/LICENSE'],
  ['mir2-web-game (https://github.com/ytc9527/mir2-web-game/tree/fb80ae15e8b6f4cc072974792f842d255246c7e5)', '../public/games/mir2/LICENSE'],
  ['js-dos emulators 8.5.3 (https://github.com/caiiiycuk/emulators/tree/e6f4e5449a5b17ae3ea0fdccfd453c8d299e9ea5)', '../public/dos/8.5.4/LICENSE'],
];
const notices = await Promise.all(files.map(async ([name, path]) =>
  name + '\n\n' + await readFile(new URL(path, import.meta.url), 'utf8')));
await writeFile(new URL('../dist/third-party-notices.txt', import.meta.url), notices.join('\n---\n\n'));
