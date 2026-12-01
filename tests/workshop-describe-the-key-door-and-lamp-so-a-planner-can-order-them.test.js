import test from 'node:test';
import assert from 'node:assert/strict';
import {pddlArchiveLampCases} from '../src/workshop-describe-the-key-door-and-lamp-so-a-planner-can-order-them.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=pddlArchiveLampCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.facts.run([trials.facts.answer].flat()).plot.rows.map(r=>r[1]),["At(入口)、LampAt(入口)、KeyAt(入口)","Sealed(入口, 書庫)","LampAt(書庫)"]);
 assert.deepEqual(trials.actions.run([trials.actions.answer].flat()).plot.rows.map(r=>r[2]),["鍵を持つ。そこに置かれた鍵を削除","門が開く。閉まっている記録を削除","書庫に移り灯りを置く。入口から人と灯りを削除"]);
 assert.deepEqual(trials.planner.run([trials.planner.answer].flat()).plot.rows.map(r=>r[1]),["使える述語、行動の渡す値、前提、効果","入口、書庫、初期の事実、LampAt(書庫)という目標","鍵を取る → 門を開く → 灯りを運ぶ"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-describe-the-key-door-and-lamp-so-a-planner-can-order-them';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-a-plan-and-adjust-it-in-use')?.available.includes(id)??false;
 assert.equal(visible(["workshop-choose-which-kind-of-uncertainty-the-mountain-record-describes"]),false);
 assert.equal(visible(["workshop-choose-how-to-plan-the-same-delivery-before-moving"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(pddlArchiveLampCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
