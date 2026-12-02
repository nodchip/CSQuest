import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {scopedLocksAndCallbacks} from '../src/workshop-return-the-key-before-asking-for-outside-help.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=scopedLocksAndCallbacks;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[1,0,2]);
 assert.deepEqual(trials.guard.run([trials.guard.answer].flat()).plot.rows.map(r=>r[1]),["記録を読む・更新する","例外で内側を出る","次に同じ鍵を使う"]);
 assert.deepEqual(trials.callback.run([trials.callback.answer].flat()).plot.rows.map(r=>r[1]),["守る鍵の内側","鍵を手放してから","必要なら鍵を取り直し、記録が変わっていないか確かめる"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["鍵で保護して読む","別の係が値を変更できる","現在の記録と条件を再確認"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-return-the-key-before-asking-for-outside-help';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='coordinate-the-workshops-parallel-activities')?.available.includes(id)??false;
 assert.equal(visible(["workshop-raise-the-shared-tally-only-if-the-old-value-matches"]),false);
 assert.equal(visible(["workshop-give-independent-shelves-separate-keys"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(scopedLocksAndCallbacks).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-return-the-key-before-asking-for-outside-help";
 const trials=[[[["manual","take","interrupt","run"],"鍵が手元に残ったまま"],[["scope","take","interrupt","run"],"途中でやめても鍵が棚に戻った"]],[[["take","copy","ask","run"],"外の係も鍵を使うので、返事を待ったまま"],[["release","ask","run"],"外の係が鍵を取り、返事をした"]],[[["copy","release","ask","change","take","apply","run"],"古い42をもとにした返事では書き替えない"],[["copy","release","ask","take","apply","run"],"今の50を確かめ、51にした"]]];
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
