import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopRulesAndStorageTrials} from '../src/workshop-rules-and-storage.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopRulesAndStorageTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,[2,0,1],1,2]);
 assert.deepEqual(trials.syntax.run([trials.syntax.answer].flat()).plot.rows.map(r=>r[1]),["合う","合わない","合わない"]);
 assert.deepEqual(trials.allocation.run([trials.allocation.answer].flat()).plot.rows.map(r=>r[1]),["3","3","3","4"]);
 assert.deepEqual(trials.loops.run([trials.loops.answer].flat()).plot.rows.map(r=>r[1]),["真","真","偽"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-rules-and-storage';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='formal-rules')?.available.includes(id)??false;
 assert.equal(visible(["workshop-system-library-links"]),false);
 assert.equal(visible(["workshop-lantern-meanings","workshop-branching-machine"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopRulesAndStorageTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-rules-and-storage";
 const trials=[[[["run"],"指示の書き方 書き戻す印「=」が足りない"],[["sign:include","run"],"指示の書き方 合う"],[["expression:missing","run"],"指示の書き方 足す前の数が足りない"]],[[["write","run"],"記録の状態 書き戻す前に、1を足します"],[["read","add","run"],"手元の数 4"],[["write","run"],"黒板A 4、黒板B 8"]],[[["run"],"「lamp」で読んだ数 4、「shared」で読んだ数 4"],[["room:inside","run"],"「lamp」で読んだ数 8、「shared」で読んだ数 4"]],[[["run"],"通った数 2 → 1 → 0"],[["start:empty","run"],"減らした回数 0回"]]];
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
