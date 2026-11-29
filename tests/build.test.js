import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {access, readFile} from 'node:fs/promises';

test('production uses a single adventure bundle and preserves the source and debug links',async()=>{
  execFileSync(process.execPath,['scripts/build.mjs']);
  const html=await readFile('dist/index.html','utf8');
  assert.match(html,/src="\.\/app\.js\?v=[a-f0-9]+"/);
  assert.match(html,/href="\.\/src\/adventure\.css\?v=[a-f0-9]+"/);
  assert.match(html,/id="app"/);
  assert.ok((await readFile('dist/app.js','utf8')).includes('csquest-workshop-journey-story-v2'));
  assert.ok((await readFile('dist/src/app.js','utf8')).includes('csquest-workshop-journey-story-v2'));
  await assert.rejects(access('dist/workshop-preview.html'),{code:'ENOENT'});
  await assert.rejects(access('dist/workshop.js'),{code:'ENOENT'});
  assert.match(await readFile('dist/sources.html','utf8'),/style\.css\?v=/);
  assert.match(await readFile('dist/debug-gathering.html','utf8'),/\.\/src\/debug-gathering\.js/);
  assert.match(await readFile('dist/src/debug-gathering.js','utf8'),/csquest-debug-gathering-v1/);
});

test('production includes social sharing metadata and its images',async()=>{
  const html=await readFile('dist/index.html','utf8');
  const site='https://nodchip.github.io/CSQuest/';
  const image=site+'data/art/csquest-social.jpg';
  assert.ok(html.includes('<meta name="twitter:card" content="summary_large_image">'));
  assert.ok(html.includes('<meta property="og:url" content="'+site+'">'));
  assert.ok(html.includes('<meta property="og:image" content="'+image+'">'));
  assert.ok(html.includes('<meta name="twitter:image" content="'+image+'">'));
  assert.match(html,/rel="icon" type="image\/png" sizes="64x64" href="\.\/favicon\.png"/);
  assert.deepEqual(await readFile('dist/favicon.png'),await readFile('favicon.png'));
  assert.deepEqual(await readFile('dist/data/art/csquest-social.jpg'),await readFile('data/art/csquest-social.jpg'));
});
