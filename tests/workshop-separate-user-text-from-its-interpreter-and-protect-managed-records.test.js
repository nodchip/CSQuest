import {replayWorkshopExperiment} from '../src/workshop-experiments.js';
import test from 'node:test';
import assert from 'node:assert/strict';
import {secureHandlingOfNoticeData} from '../src/workshop-separate-user-text-from-its-interpreter-and-protect-managed-records.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=secureHandlingOfNoticeData;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2]);
 assert.deepEqual(trials.observe.run([trials.observe.answer].flat()).plot.rows.map(r=>r[1]),["旅人が書いた内容を文字として出す","検索の条件と値を別に渡す","権限のある役割を確認してから正式な記録を変える"]);
 assert.deepEqual(trials.review.run([trials.review.answer].flat()).plot.rows.map(r=>r[1]),["受け付ける型、長さ、意味を明らかにする","本人や役割に応じて必要な操作だけに絞る","正しいデータが読みやすくなり、許可のない変更が通らないことを確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-separate-user-text-from-its-interpreter-and-protect-managed-records';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='curriculum-se-construction')?.available.includes(id)??false;
 assert.equal(visible(["workshop-add-a-failing-empty-manifest-test-before-fixing-a-total"]),false);
 assert.equal(visible(["workshop-validate-a-pickup-count-before-making-a-persistent-change"]),true);
 assert.equal(newEntrances[id].scenarios.length,2);
 Object.values(secureHandlingOfNoticeData).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});

test('trial results determine advancement',()=>{
 const id="workshop-separate-user-text-from-its-interpreter-and-protect-managed-records";
 const trials=[[[["run"],"文字で出した"],[["task:search","run"],"届け先が1件見つかった"],[["task:change","run"],"先に窓口で確認する"]],[[["run"],"担当する係に確認を頼む"],[["role:official","card:empty","run"],"届け先にする名前を確かめる"],[["card:valid","run"],"照合した届け先を1件直した"]]];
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
