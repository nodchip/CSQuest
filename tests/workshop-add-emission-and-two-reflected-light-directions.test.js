import test from 'node:test';
import assert from 'node:assert/strict';
import {WorkshopRenderingEquation} from '../src/workshop-add-emission-and-two-reflected-light-directions.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=WorkshopRenderingEquation;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,0,2]);
 assert.deepEqual(trials.contribution.run([trials.contribution.answer].flat()).plot.rows.map(r=>r[3]),["1 sr","1 sr"]);
 assert.deepEqual(trials.emission.run([trials.emission.answer].flat()).plot.rows.map(r=>r[2]),["Aから３、Bから１","Aから０、Bから１"]);
 assert.deepEqual(trials.many.run([trials.many.answer].flat()).plot.rows.map(r=>r[2]),["光源が見えるか","その面に入って出た光も求める","実際の照明は二方向だけでない"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-add-emission-and-two-reflected-light-directions';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-git-rendering')?.available.includes(id)??false;
 assert.equal(visible(["workshop-pass-parent-motion-to-a-lamp-and-clip-lines-to-the-window"]),false);
 assert.equal(visible(["workshop-trace-light-through-emission-reflection-and-scattering"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(WorkshopRenderingEquation).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
