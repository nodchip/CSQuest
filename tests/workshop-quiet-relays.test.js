import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {workshopQuietRelaysTrials} from '../src/workshop-quiet-relays.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=workshopQuietRelaysTrials;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2,1]);
 assert.deepEqual(trials.fault.run([1]).plot.rows.map(r=>r.slice(2)),[['ない','ない'],['ない','ない'],['ない','ある']]);
 assert.deepEqual(trials.completion.run([0]).plot.rows.map(r=>r.slice(1)),[['0','1','いいえ'],['1','0','いいえ'],['0','0','はい']]);
 assert.deepEqual(trials.cancel.run([1]).plot.rows.map(r=>r[2]),['まだ','まだ','確認できる']);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-quiet-relays';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='parallel-work')?.available.includes(id)??false;
 assert.equal(visible(["workshop-shared-counter"]),false);
 assert.equal(visible(["workshop-ordered-crafts"]),true);
 assert.equal(newEntrances[id].scenarios.length,4);
 Object.values(workshopQuietRelaysTrials).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-quiet-relays";
 const trials=[[[["wait","run"],"受付の返事 まだない"],[["lost","wait","run"],"受付の返事 まだない"],[["delayed","wait","run"],"受付の返事 まだない"],[["wait","run"],"受付の返事 届いた"]],[[["send","inspect","run"],"知らせがまだ移動中"],[["deliver","inspect","run"],"仕上げの確認 係が作業中"],[["finish","inspect","run"],"仕事がすべて終わった"]],[[["inspect","run"],"残りの仕事 二人分"],[["give","finish","inspect","run"],"残りの仕事 なし"]],[[["send","run"],"中止の知らせ 移動中"],[["read","run"],"担当が受け取った"],[["tidy","run"],"受付で作業の終了を確認 できた"]]];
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
