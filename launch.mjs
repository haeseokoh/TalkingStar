import { spawn } from 'node:child_process';
import { fileURLToPath } from 'node:url';
import { setTimeout as delay } from 'node:timers/promises';

const address = 'http://127.0.0.1:4173/';

async function isReady() {
  try {
    const response = await fetch(address, { signal: AbortSignal.timeout(800) });
    return response.ok && (await response.text()).includes('<title>Talking Star');
  } catch {
    return false;
  }
}

if (!await isReady()) {
  const project = fileURLToPath(new URL('.', import.meta.url));
  const server = spawn(process.execPath, ['server.mjs'], {
    cwd: project,
    env: { ...process.env, PORT: '4173' },
    detached: true,
    windowsHide: true,
    stdio: 'ignore',
  });
  server.unref();
  const deadline = Date.now() + 15_000;
  while (!await isReady()) {
    if (Date.now() >= deadline) {
      console.error('Talking Star could not start. Check port 4173.');
      await delay(6000);
      process.exit(1);
    }
    await delay(250);
  }
}

spawn('explorer.exe', [address], { detached: true, stdio: 'ignore' }).unref();
