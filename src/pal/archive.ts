import { unzip } from 'fflate';

export const maxArchiveBytes = 192 * 1024 * 1024;

const required = [
  'abc.mkf', 'ball.mkf', 'data.mkf', 'f.mkf', 'fbp.mkf', 'fire.mkf',
  'gop.mkf', 'map.mkf', 'mgo.mkf', 'pat.mkf', 'rgm.mkf', 'sss.mkf', 'm.msg', 'word.dat',
];

export async function readGameArchive(bytes: Uint8Array) {
  if (bytes.length > maxArchiveBytes) throw new Error('请选择 192 MB 以内的原作资源 ZIP。');
  let expandedBytes = 0;
  const files = await new Promise<Record<string, Uint8Array>>((resolve, reject) => {
    unzip(bytes, {
      filter: ({ name, originalSize }) => {
        if (!/\.(mkf|dat|msg|asc|fon|mid|mp3|ogg|wav|rpg)$/i.test(name)) return false;
        // Extract only game data and save slots. Ignore executables and supplied configuration.
        if (name.split('/').some(part => !part || part === '.' || part === '..' || part.startsWith('.'))
          || /[\\:\u0000-\u001f]/.test(name)) return false;
        expandedBytes += originalSize;
        return expandedBytes <= 320 * 1024 * 1024;
      },
    }, (error, data) => error ? reject(new Error('无法解压此文件，请选择完整的 ZIP。')) : resolve(data));
  });
  if (expandedBytes > 320 * 1024 * 1024) throw new Error('解压后的游戏资源超过 320 MB。');

  const entries = Object.entries(files).map(([name, data]) => [name.toLowerCase(), data] as const);
  const roots = entries.filter(([name]) => name.split('/').at(-1) === 'sss.mkf')
    .map(([name]) => name.slice(0, -'sss.mkf'.length));
  for (const root of new Set(roots)) {
    const game = new Map<string, Uint8Array>();
    for (const [name, data] of entries) {
      if (!name.startsWith(root)) continue;
      const relative = name.slice(root.length);
      if (game.has(relative)) throw new Error('ZIP 中存在同名游戏文件，请只打包一个版本。');
      game.set(relative, data);
    }
    if (!required.every(name => game.get(name)?.length)) continue;
    // SDLPAL distinguishes DOS and Windows data by the first compressed chunk.
    const abc = game.get('abc.mkf')!;
    const view = new DataView(abc.buffer, abc.byteOffset, abc.byteLength);
    const tableBytes = abc.length >= 8 ? view.getUint32(0, true) : 0;
    if (tableBytes < 8 || tableBytes > abc.length || tableBytes % 4) {
      throw new Error('ABC.MKF 的索引损坏，请重新打包原作文件。');
    }
    for (let index = 0; index + 4 < tableBytes; index += 4) {
      const offset = view.getUint32(index, true);
      const end = view.getUint32(index + 4, true);
      if (offset < tableBytes || end < offset || end > abc.length) break;
      if (end - offset >= 4) {
        const dos = view.getUint32(offset, false) === 0x594a5f31; // YJ_1
        return { edition: dos ? 'dos' as const : 'win' as const, files: game };
      }
    }
    throw new Error('ABC.MKF 中缺少可读取的游戏数据。');
  }
  throw new Error('缺少原作文件。请将同一版的 MKF、M.MSG 和 WORD.DAT 等资源一起打包。');
}
