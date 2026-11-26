import { lstat, open, readdir, realpath } from 'node:fs/promises';
import { basename, isAbsolute, join, relative, sep } from 'node:path';

const ignoredDirectories = new Set(['.git', 'node_modules', '.venv']);
const ignoredFile = /^(?:\.env(?:\.|$)|id_(?:rsa|ed25519)$)|\.(?:pem|pfx|key)$/i;
const decoder = new TextDecoder('utf-8', { fatal: true });

export async function readLocalFolder(input, budget) {
  if (typeof input !== 'string' || input.length > 500 || !isAbsolute(input) ||
      (process.platform === 'win32' && !/^[a-z]:[\\/]/i.test(input))) {
    throw new Error('이 PC의 절대 폴더 경로를 입력하세요.');
  }
  let root;
  try {
    root = await realpath(input);
    if (!(await lstat(root)).isDirectory()) throw new Error();
  } catch {
    throw new Error('지정한 폴더를 열 수 없습니다.');
  }
  const files = [];
  const directories = [root];
  let visited = 0;
  let omitted = 0;
  let limited = false;
  while (directories.length && !limited) {
    const folder = directories.shift();
    let entries;
    try {
      entries = await readdir(folder, { withFileTypes: true });
    } catch {
      omitted++;
      continue;
    }
    for (const entry of entries.sort((a, b) => a.name.localeCompare(b.name))) {
      if (++visited > 1000 || budget.count <= 0 || budget.bytes <= 0) {
        limited = true;
        break;
      }
      const candidate = join(folder, entry.name);
      if (entry.isDirectory()) {
        if (!ignoredDirectories.has(entry.name.toLowerCase())) directories.push(candidate);
        continue;
      }
      if (!entry.isFile() || ignoredFile.test(entry.name)) {
        omitted++;
        continue;
      }
      const path = (basename(root) || root) + '/' + relative(root, candidate).split(sep).join('/');
      let file;
      try {
        if (path.length > 500 || await realpath(candidate) !== candidate) throw new Error();
        file = await open(candidate);
        const cap = Math.min(budget.perFile, budget.bytes);
        if ((await file.stat()).size > cap) throw new Error();
        const buffer = Buffer.alloc(cap + 1);
        const { bytesRead } = await file.read(buffer, 0, buffer.length, 0);
        if (bytesRead > cap) throw new Error();
        const content = decoder.decode(buffer.subarray(0, bytesRead));
        if (/[\u0000-\u0008\u000b\u000c\u000e-\u001f]/.test(content)) throw new Error();
        files.push({ path, content });
        budget.count--;
        budget.bytes -= Buffer.byteLength(content);
      } catch {
        omitted++;
      } finally {
        await file?.close().catch(() => {});
      }
    }
  }
  return { root, files, limited, omitted };
}
