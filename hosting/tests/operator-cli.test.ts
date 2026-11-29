import {spawnSync} from 'node:child_process';
import {mkdtempSync, rmSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {expect, it} from 'vitest';

it.each([
  'https://yourfeed-control.alanzhu.dev/',
  'https://YOURFEED-CONTROL.alanzhu.dev./',
])('rejects retired control origin %s before any request in dry-run mode', (origin) => {
  const dir = mkdtempSync(join(tmpdir(), 'yourfeed-operator-'));
  try {
    const request = join(dir, 'request.json');
    writeFileSync(request, JSON.stringify({operation: 'list'}));
    // A fetch attempt exits the child immediately, even if the CLI catches errors.
    const blockFetch = 'data:text/javascript,globalThis.fetch = () => process.exit(99)';
    const result = spawnSync(process.execPath, [
      '--import', blockFetch, 'hosting/scripts/operator.mjs', origin, request, '--dry-run',
    ], {encoding: 'utf8'});
    expect(result.error).toBeUndefined();
    expect(result.status).toBe(1);
    expect(result.stderr.trim()).toBe('This control origin is retired');
  } finally {
    rmSync(dir, {recursive: true, force: true});
  }
});
