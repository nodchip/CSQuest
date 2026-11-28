import test from 'node:test';
import assert from 'node:assert/strict';
import {repairMosaicBoundary} from '../src/workshop-restore-missing-mosaic-cells-by-solving-a-discrete-poisson-problem.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=repairMosaicBoundary;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,1,0]);
 assert.deepEqual(trials.solve.run([trials.solve.answer].flat()).plot.rows.map(r=>r[2]),["上下左右の４値を平均","変更しない","結果と比べるためだけに使う"]);
 assert.deepEqual(trials.poisson.run([trials.poisson.answer].flat()).plot.rows.map(r=>r[2]),["領域内で周囲の平均に合う","差に沿う値を欠けた中で求める","b=0なら４近傍の平均"]);
 assert.deepEqual(trials.verify.run([trials.verify.answer].flat()).plot.rows.map(r=>r[2]),["約80.86","約4.86","約0.0012"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-restore-missing-mosaic-cells-by-solving-a-discrete-poisson-problem';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-image')?.available.includes(id)??false;
 assert.equal(visible(["workshop-separate-broad-stripes-and-a-fine-checker-pattern-by-frequency"]),false);
 assert.equal(visible(["workshop-restore-a-painted-panel-without-magnifying-its-noise"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(repairMosaicBoundary).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

import {repairWorkshopTile} from '../src/workshop-restore-missing-mosaic-cells-by-solving-a-discrete-poisson-problem.js';

test('inpainting improves on the masked fixture and leaves every known cell untouched', () => {
 const initial=repairWorkshopTile(0);
 const first=repairWorkshopTile(1);
 const intermediate=repairWorkshopTile(8);
 const result=repairWorkshopTile(32);
 assert.equal(first.pixels[24],0);
 assert.equal(intermediate.pixels[24],72.5);
 assert(Math.abs(result.pixels[24]-80)<0.002);
 assert(initial.error>first.error&&first.error>intermediate.error&&intermediate.error>result.error);
 assert(result.error<0.002);
 for (let i=0;i<49;i++) {
  const x=i%7, y=Math.floor(i/7);
  if(x<2||x>4||y<2||y>4)assert.equal(result.pixels[i],initial.pixels[i]);
 }
});
