import test from 'node:test';
import assert from 'node:assert/strict';
import {execFileSync} from 'node:child_process';
import {access, readFile} from 'node:fs/promises';
import {posix} from 'node:path';
import {parse} from 'acorn';
import {newEntrances, newEntranceIds} from '../src/new-entrances.js';
import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import {readQuestAreas} from '../src/quest-board.js';
import {questDefinitions,gatheringQuest} from '../src/quest-registry.js';

test('production separates the adventure entry, lessons, and later views',async t=>{
  execFileSync(process.execPath,['scripts/build.mjs']);
  await t.test('built question scenes have prompts, distinct wrong outcomes, and reasons',()=>{
    const {echo,heading,missing,missingDisplayedReason}=JSON.parse(
      execFileSync(process.execPath,['scripts/audit-question-design.mjs'],{encoding:'utf8'}));
    assert.deepEqual({echo,heading,missing,missingDisplayedReason},
      {echo:0,heading:0,missing:0,missingDisplayedReason:0});
  });
  const html=await readFile('dist/index.html','utf8');
  const entry=html.match(/type="module" src="\.\/(app-[A-Z0-9]+\.js)"/)?.[1];
  assert.ok(entry);
  assert.match(html,/href="\.\/src\/adventure\.css\?v=[a-f0-9]+"/);
  assert.match(html,/id="app"/);
  const app=await readFile(`dist/${entry}`,'utf8');
  assert.match(app,/import\("\.\/chunks\//);
  assert.ok(Buffer.byteLength(app)<25_000,'The title entry should stay small');
  const gameEntry=app.match(/import\("\.\/(chunks\/[^"]+)"\)/)[1];
  const gameSources=new Map();
  async function readGameModule(file){
    if(gameSources.has(file))return;
    const source=await readFile(`dist/${file}`,'utf8');
    gameSources.set(file,source);
    const imports=parse(source,{ecmaVersion:'latest',sourceType:'module'}).body.filter(node=>node.type==='ImportDeclaration');
    for(const node of imports)await readGameModule(posix.join(posix.dirname(file),node.source.value));
  }
  await readGameModule(gameEntry);
  const game=[...gameSources.values()].join('\n');
  assert.ok(Buffer.byteLength(game)<1_200_000,'Starting the adventure should keep experiments and restore validation deferred');
  assert.match(game,/以前の冒険の記録を読み込めませんでした/);
  const index=JSON.parse(await readFile('dist/quest-area-index.json','utf8'));
  const expectedAreas=readQuestAreas(await readFile('docs/curriculum-verification.csv','utf8'));
  assert.deepEqual(index,Object.fromEntries([...expectedAreas].map(([id,areas])=>[id,[...areas]])));
  const learningNotes=JSON.parse(await readFile('dist/learning-legacy-index.json','utf8'));
  const legacyIds=[...questDefinitions.values(),gatheringQuest].filter(({activity})=>activity!=='scenarios').map(({id})=>id);
  assert.deepEqual(Object.keys(learningNotes).sort(),legacyIds.sort());
  assert.ok(Object.values(learningNotes).every(note=>typeof note==='string'&&note.trim()));
  assert.match(learningNotes['workshop-opening'],/順次処理/);
  assert.match(learningNotes[gatheringQuest.id],/時刻つきの記録/);
  const manifest=JSON.parse(await readFile('dist/lesson-modules.json','utf8'));
  assert.deepEqual(Object.keys(manifest).filter(key=>!key.startsWith('view:')).sort(),[...newEntranceIds].sort());
  const lesson=manifest['workshop-steps'];
  const view=manifest['view:fourRegion'];
  assert.match(lesson,/^lessons\/workshop-steps-[A-Z0-9]+\.js$/);
  assert.match(view,/^views\/fourRegion-[A-Z0-9]+\.js$/);
  assert.ok(!app.includes(lesson) && !app.includes(view));
  assert.ok((await readFile(`dist/${lesson}`,'utf8')).includes(newEntrances['workshop-steps'].goal));
  const expressions=await readFile(`dist/${manifest['workshop-expressions']}`,'utf8');
  const {intro,lesson:connection}=newEntrances['workshop-expressions'];
  const {prompt}=replayWorkshopExperiment('workshop-expressions',0,[]);
  assert.doesNotMatch(prompt,/JavaScript|オペランド/);
  assert.match(connection,/JavaScript/);
  assert.doesNotMatch(intro,/JavaScript|オペランド/);
  assert.ok(expressions.includes(intro) && expressions.includes(connection));
  assert.ok(!app.includes(intro) && !app.includes(connection));
  assert.ok(!game.includes(intro) && !game.includes(connection) && !game.includes(prompt));
  assert.match(await readFile(`dist/${view}`,'utf8'),/掲示板の相談/);
  await assert.rejects(access('dist/app.js'),{code:'ENOENT'});
  assert.ok((await readFile('dist/src/adventure-title.js','utf8')).includes('csquest-workshop-journey-story-v2'));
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
