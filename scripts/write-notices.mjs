import { readFile, writeFile } from 'node:fs/promises';

const files = [
  ['tetris-toolkit', '../node_modules/tetris-toolkit/LICENSE'],
  ['JSNES', '../node_modules/jsnes/LICENSE'],
  ['fflate', '../node_modules/fflate/LICENSE'],
  ['Lucide icons', '../replica/design/lucide-license.txt'],
  ['EmulatorJS 4.2.3 (https://github.com/EmulatorJS/EmulatorJS/tree/4.2.3)', '../public/arcade/4.2.3/LICENSE'],
  ['FinalBurn Neo (https://github.com/EmulatorJS/FBNeo)', '../public/arcade/4.2.3/cores/LICENSE-FBNeo.txt'],
];
const notices = await Promise.all(files.map(async ([name, path]) =>
  name + '\n\n' + await readFile(new URL(path, import.meta.url), 'utf8')));
await writeFile(new URL('../dist/third-party-notices.txt', import.meta.url), notices.join('\n---\n\n'));
