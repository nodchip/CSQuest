import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {access, readFile} from 'node:fs/promises';
import {newEntranceIds} from '../src/new-entrances.js';

test('production separates the adventure entry, lessons, and later views',async()=>{
  execFileSync(process.execPath,['scripts/build.mjs']);
  const html=await readFile('dist/index.html','utf8');
  const entry=html.match(/type="module" src="\.\/(app-[A-Z0-9]+\.js)"/)?.[1];
  assert.ok(entry);
  assert.match(html,/href="\.\/src\/adventure\.css\?v=[a-f0-9]+"/);
  assert.match(html,/id="app"/);
  const app=await readFile(`dist/${entry}`,'utf8');
  const manifest=JSON.parse(await readFile('dist/lesson-modules.json','utf8'));
  assert.deepEqual(Object.keys(manifest).filter(key=>!key.startsWith('view:')).sort(),[...newEntranceIds].sort());
  const lesson=manifest['workshop-steps'];
  const view=manifest['view:fourRegion'];
  assert.match(lesson,/^lessons\/workshop-steps-[A-Z0-9]+\.js$/);
  assert.match(view,/^views\/fourRegion-[A-Z0-9]+\.js$/);
  assert.ok(!app.includes(lesson) && !app.includes(view));
  assert.match(await readFile(`dist/${lesson}`,'utf8'),/お願いを順番にたどって目的地を確かめる/);
  assert.match(await readFile(`dist/${view}`,'utf8'),/掲示板の相談/);
  await assert.rejects(access('dist/app.js'),{code:'ENOENT'});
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
