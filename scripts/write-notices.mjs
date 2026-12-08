import { readFile, writeFile } from 'node:fs/promises';

const files = [
  ['tetris-toolkit', '../node_modules/tetris-toolkit/LICENSE'],
  ['JSNES', '../node_modules/jsnes/LICENSE'],
  ['Lucide icons', '../replica/design/lucide-license.txt'],
];
const notices = await Promise.all(files.map(async ([name, path]) =>
  name + '\n\n' + await readFile(new URL(path, import.meta.url), 'utf8')));
await writeFile(new URL('../dist/third-party-notices.txt', import.meta.url), notices.join('\n---\n\n'));
