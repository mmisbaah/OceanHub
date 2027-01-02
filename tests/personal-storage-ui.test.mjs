import test from 'node:test';
import assert from 'node:assert/strict';
import {spawnSync} from 'node:child_process';
import {fileURLToPath} from 'node:url';
test('a fresh Guest account page leaves loading, supports Google copy, and preserves original work through sign-out',()=>{
  const result=spawnSync(process.execPath,['--loader','./tests/jsx-loader.mjs','./tests/personal-storage-ui.fixture.mjs'],{cwd:fileURLToPath(new URL('..',import.meta.url)),encoding:'utf8',timeout:30000});
  assert.equal(result.status,0,result.stdout+'\n'+result.stderr);assert.match(result.stdout,/Guest startup, Google sign-in/);
});
