import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopWovenRecordsTrials} from '../src/workshop-woven-records.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopWovenRecordsTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.select.run([1]).plot.rows.map(r=>r[3]),['選ぶ','対象外','対象外','対象外']);
 assert.deepEqual(trials.points.run([0]).plot.rows.map(r=>r[2]),['call','execution','body:writeNote']);
 assert.match(trials.logs.run([1]).plot.rows[2][2],/ハッシュは同じ/);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-woven-records';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='aspect-tools')?.available.includes(id)??false;
 assert.equal(visible(["workshop-shared-promises","workshop-module-boundaries"]),false);
 assert.equal(visible(["workshop-advice-paths"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopWovenRecordsTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-woven-records";
 const trials=[[[["name","run"],"控えを付ける道具 3つ"],[["text","run"],"控えを付ける道具 2つ"],[["both","run"],"控えを付ける道具 1つ"]],[[["caller","run"],"依頼する係が仕事を頼んだ → 帳面に書いた"],[["worker","run"],"書く係が仕事を始めた → 帳面に書いた"],[["both","run"],"依頼する係が仕事を頼んだ → 書く係が仕事を始めた"]],[[["read","enable","write","run"],"作業台の手順 控えの手順なし、実際の仕事 帳面に書いた"],[["reset","compile","read","enable","write","run"],"棚の指示書 控えの手順あり"],[["reset","load","read","enable","write","run"],"棚の指示書 元の指示書のまま、作業台の手順 控えの手順あり"]],[[["plain","run"],"作業台の手順 控えの手順なし"],[["compile","run"],"棚の指示書 控えの手順あり"],[["load","run"],"棚の指示書 元の指示書のまま、作業台の手順 控えの手順あり、実際の仕事 帳面に書き、控えを残した"]]];
 for(const [stage,comparisons] of trials.entries()){
  const actions=[];
  assert.equal(replayWorkshopExperiment(id,stage,actions).done,false);
  for(const [i,[trial,expected]] of comparisons.entries()){
   actions.push(...trial);
   const view=replayWorkshopExperiment(id,stage,actions);
   assert.ok(view.observations.at(-1).includes(expected),view.observations.at(-1));
   assert.equal(view.done,i===comparisons.length-1);
  }
 }
});
