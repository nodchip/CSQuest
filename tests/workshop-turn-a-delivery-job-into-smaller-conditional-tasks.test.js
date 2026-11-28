import test from 'node:test';
import assert from 'node:assert/strict';
import {hierarchicalDeliveryTaskCases} from '../src/workshop-turn-a-delivery-job-into-smaller-conditional-tasks.js';
import {newEntrances,checkNewEntrance} from '../src/new-entrances.js';
import {workshopQuestGroups} from '../src/workshop-quest-groups.js';
import {questGroupPlans,unlockedQuestGroups} from '../src/quest-group-unlocks.js';

test('各場面の根拠と選択結果を照合する',()=>{
 const trials=hierarchicalDeliveryTaskCases;
 assert.deepEqual(Object.values(trials).map(t=>t.answer),[0,2,1]);
 assert.deepEqual(trials.decompose.run([trials.decompose.answer].flat()).plot.rows.map(r=>r[1]),["品を用意する、道を選ぶ、運ぶ","在庫があれば取り出す。なければ必要な材料から作る","棚から一つ取る、荷車を進めるなど、そのまま実行できる手"]);
 assert.deepEqual(trials.methods.run([trials.methods.answer].flat()).plot.rows.map(r=>r[2]),["品を取る","材料を組み立てて品にする","山道を使う方法へ分ける"]);
 assert.deepEqual(trials.limits.run([trials.limits.answer].flat()).plot.rows.map(r=>r[1]),["目的の仕事に必要な下の手を候補にしやすい","使える可能性があっても、定義した方法に入れる必要がある","上で分けた仕事同士でも、対象や順序の制約を確かめる"]);
});

test('依頼の開放条件とゲームの全判定を照合する',()=>{
 const id='workshop-turn-a-delivery-job-into-smaller-conditional-tasks';
 const visible=done=>unlockedQuestGroups(workshopQuestGroups(done,true,true),questGroupPlans.workshop,done).find(group=>group.id==='make-a-plan-and-adjust-it-in-use')?.available.includes(id)??false;
 assert.equal(visible(["workshop-protect-the-cleared-path-without-ordering-every-job"]),false);
 assert.equal(visible(["workshop-build-the-planning-layers-before-lighting-both-lamps"]),true);
 assert.equal(newEntrances[id].scenarios.length,3);
 Object.values(hierarchicalDeliveryTaskCases).forEach((trial,i)=>{
  const answer=Array.isArray(trial.answer)?trial.answer:[trial.answer];
  assert.equal(trial.run(answer).ok,true);
  for(const choice of [answer,[],[0],[1],[2],[3],answer.slice(1),[...answer].reverse(),[answer[0],answer[0]]]){
   assert.equal(trial.run(choice).ok,checkNewEntrance(id,i,choice),'判定の不一致');
  }
 });
});
